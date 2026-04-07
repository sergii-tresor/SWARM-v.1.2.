/**
 * BullMQ Worker — scores individual leads via Claude AI.
 */
import { Worker, Job } from 'bullmq';
import redis from '../config/redis';
import { prisma } from '../config/prisma';
import { QUEUE } from '../config/constants';
import { ScoringController } from '../m5-scoring/scoring.controller';
import { buildM5InputFromDB } from '../m5-scoring/scoring.integration';
import { env } from '../config/env';

interface ScoreJobData {
  leadId: string;
}

export function createScoreWorker(): Worker {
  // Initialize M5 Scoring Controller (3-pass Haiku -> Haiku -> Sonnet)
  const controller = new ScoringController(env.ANTHROPIC_API_KEY);

  const worker = new Worker<ScoreJobData>(
    QUEUE.SCORE_LEADS,
    async (job: Job<ScoreJobData>) => {
      const { leadId } = job.data;

      // 1. Load lead and settings
      const lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (!lead) {
        console.warn(`[ScoreWorker] Lead ${leadId} not found, skipping`);
        return;
      }

      const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });
      if (!settings?.claudeKey && !env.ANTHROPIC_API_KEY) {
        console.warn('[ScoreWorker] Anthropic API key not configured, skipping scoring');
        return;
      }

      // 2. Map DB lead to M5 input (bio-only fallback if no post context)
      const input = await buildM5InputFromDB(leadId, settings?.industries);
      if (!input) {
        console.warn(`[ScoreWorker] Failed to build M5 input for lead ${leadId}`);
        return;
      }

      // 3. Run M5 3-pass scoring pipeline
      // This method handles:
      // - Pass 1: Quality (Haiku)
      // - Pass 2: Intent/Urgency (Haiku)
      // - Pass 3: Final Analysis + DM (Sonnet)
      // - Persistence to DB (prisma.lead.update)
      // - WebSocket events (io.emit)
      // - Telegram alerts (high-score)
      const result = await controller.scoreLead(input);

      return {
        leadId,
        score: result.overallScore,
        stage: result.filterStage,
        segment: result.segment
      };
    },
    {
      connection: redis,
      concurrency: 2, // M5 is slower (3 passes), keep concurrency low
      limiter: { max: 5, duration: 60000 }, // Rate limit for Anthropic API
    },
  );

  worker.on('completed', (job) => {
    console.log(`[ScoreWorker] ✓ Lead ${job.data.leadId} processed by M5:`, job.returnvalue);
  });

  worker.on('failed', (job, err) => {
    console.error(`[ScoreWorker] ✗ Job ${job?.id} failed:`, err.message);
  });

  return worker;
}
