/**
 * Scheduler — cron jobs for automated scraping, scoring, digest, data retention.
 */
import cron from 'node-cron';
import { Queue } from 'bullmq';
import redis from '../config/redis';
import { prisma } from '../config/prisma';
import { QUEUE } from '../config/constants';
import { sendDailyDigest } from './notifications/notifier';
import { LeadStatus, Platform } from '../types';

const parseQueue = new Queue(QUEUE.PARSE_LEADS, { connection: redis });

let scheduledJobs: cron.ScheduledTask[] = [];
let parseTimeout: NodeJS.Timeout | null = null;

export async function startScheduler(): Promise<void> {
  const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });
  if (!settings) {
    console.warn('[Scheduler] No settings found, using defaults');
    return;
  }

  stopScheduler(); // Clear any existing jobs

  // ─── Parse leads (Randomized interval) ──────────────────────────────────
  const scheduleNextParse = async () => {
    const currentSettings = await prisma.settings.findUnique({ where: { id: 'singleton' } });
    const min = currentSettings?.refreshMin ?? 30;
    const max = currentSettings?.refreshMax ?? 120;
    
    // Random interval in minutes
    const intervalMins = Math.floor(Math.random() * (max - min + 1)) + min;
    console.log(`[Scheduler] Next parse scheduled in ${intervalMins} minutes`);

    parseTimeout = setTimeout(async () => {
      const activePlatforms = currentSettings?.platforms ?? [];
      if (activePlatforms.length > 0) {
        console.log(`[Scheduler] Queuing parse for: ${activePlatforms.join(', ')}`);
        for (const platform of activePlatforms) {
          await parseQueue.add(
            `scheduled-parse-${platform.toLowerCase()}`,
            { platform: platform as Platform, source: 'scheduler' },
            { removeOnComplete: 50 },
          );
        }
      }
      scheduleNextParse(); // Schedule next run
    }, intervalMins * 60 * 1000);
  };

  scheduleNextParse();

  // ─── Daily digest — 09:00 Kyiv time (UTC+3 = 06:00 UTC) ─────────────────
  if (settings.dailyDigest && settings.digestEmail) {
    scheduledJobs.push(
      cron.schedule('0 6 * * *', async () => {
        console.log('[Scheduler] Sending daily digest...');
        await sendDailyDigest();
      }),
    );
  }

  // ─── Metrics snapshot — 23:55 daily ────────────────────────────────────
  scheduledJobs.push(
    cron.schedule('55 23 * * *', async () => {
      console.log('[Scheduler] Capturing daily metrics snapshot...');
      await captureDailyMetrics();
    }),
  );

  // ─── Data retention — midnight daily ───────────────────────────────────
  scheduledJobs.push(
    cron.schedule('0 0 * * *', async () => {
      console.log('[Scheduler] Running data retention cleanup...');
      await runDataRetention(settings.dataRetention);
    }),
  );

  console.log(
    `[Scheduler] Started — parse every ${intervalMins}m, metrics at 23:55, retention at 00:00`,
  );
}

export function stopScheduler(): void {
  scheduledJobs.forEach((job) => job.stop());
  scheduledJobs = [];
  if (parseTimeout) {
    clearTimeout(parseTimeout);
    parseTimeout = null;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function captureDailyMetrics(): Promise<void> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const platform of Object.values(Platform)) {
    const [total, scored, active, converted] = await Promise.all([
      prisma.lead.count({ where: { platform, createdAt: { gte: today } } }),
      prisma.lead.count({ where: { platform, aiScore: { gt: 0 } } }),
      prisma.lead.count({
        where: {
          platform,
          status: { in: [LeadStatus.New, LeadStatus.Qualified, LeadStatus.Contacted] },
        },
      }),
      prisma.lead.count({ where: { platform, status: LeadStatus.Converted } }),
    ]);

    const contacted = await prisma.lead.count({
      where: {
        platform,
        status: { in: [LeadStatus.Contacted, LeadStatus.Converted] },
      },
    });

    await prisma.dailyMetric.upsert({
      where: { date_platform: { date: today, platform } },
      update: { totalLeads: total, scoredLeads: scored, pipelineActive: active, conversions: converted },
      create: {
        date: today,
        platform,
        totalLeads: total,
        scoredLeads: scored,
        pipelineActive: active,
        conversions: converted,
        conversionPct: contacted > 0 ? (converted / contacted) * 100 : 0,
      },
    });
  }
}

async function runDataRetention(retentionDays: number): Promise<void> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - retentionDays);

  const { count } = await prisma.lead.updateMany({
    where: {
      status: LeadStatus.Archived,
      updatedAt: { lt: cutoff },
    },
    data: { status: LeadStatus.Archived }, // Already archived, just log
  });

  if (count > 0) {
    console.log(`[Retention] ${count} leads past ${retentionDays}-day window`);
  }
}
