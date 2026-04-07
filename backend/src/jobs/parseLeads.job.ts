/**
 * BullMQ Worker — parse-leads queue.
 *
 * M4 update: uses new ThreadsParser (full Playwright impl),
 * ScheduleEngine (human work hours check), and TelegramReporter
 * for error/block callbacks.
 *
 * Flow:
 *   1. Check schedule — skip if outside working hours
 *   2. Run platform parser with stealth + antidetect
 *   3. Deduplicate leads
 *   4. Save to DB
 *   5. Emit WebSocket progress events
 *   6. Queue scoring for new leads
 *   7. Send Telegram alert on block/error
 */
import { Worker, Queue, Job } from 'bullmq';
import redis from '../config/redis';
import { prisma } from '../config/prisma';
import { QUEUE } from '../config/constants';
import { deduplicateLeads } from '../services/parsers/deduplicator';
import { LinkedInParser } from '../services/parsers/linkedin.parser';
import { ThreadsParser } from '../parsers/threads.parser';
import { getScheduleStatus, generateDaySchedule } from './schedule.engine';
import { onParserBlocked, sendCriticalAlert } from '../bots/telegram.reporter';
import { emitParserProgress, emitParserDone, emitActivity } from '../websocket/events';
import { Platform, RawLead } from '../types';
import { BlockedError } from '../parsers/antidetect';

// ─── Job data shape ───────────────────────────────────────────────────────────

interface ParseJobData {
  platform: Platform;
  query?: string;
  source?: string;
  forceRun?: boolean;  // bypass schedule check
}

// ─── Score queue ──────────────────────────────────────────────────────────────

const scoreQueue = new Queue(QUEUE.SCORE_LEADS, { connection: redis });

// ─── Worker factory ───────────────────────────────────────────────────────────

export function createParseWorker(): Worker {
  const worker = new Worker<ParseJobData>(
    QUEUE.PARSE_LEADS,
    async (job: Job<ParseJobData>) => {
      const { platform, forceRun } = job.data;
      console.log(`[ParseWorker] Job ${job.id} — platform: ${platform}`);

      // ─── 1. Schedule check ─────────────────────────────────────────────────
      if (!forceRun) {
        const schedule = generateDaySchedule(new Date());
        const status = getScheduleStatus(schedule);

        if (!status.isWorkingNow) {
          const reason = status.currentBreak;
          const nextAt = status.nextRunAt?.toLocaleTimeString('uk-UA') ?? 'tomorrow';
          console.log(`[ParseWorker] Outside work hours (${reason}) — skipping until ${nextAt}`);
          return { skipped: true, reason, nextRunAt: status.nextRunAt };
        }
      }

      // ─── 2. Load settings ──────────────────────────────────────────────────
      const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });
      
      const themes = (settings?.themes as any[]) || []; // eslint-disable-line @typescript-eslint/no-explicit-any
      const selectedThemeIds = (settings?.selectedThemeIds as string[]) || [];
      const activeLanguages = (settings?.activeLanguages as string[]) || ['ru'];
      const randomizeKeys = settings?.randomizeKeys ?? true;
      const oneThemePerSession = settings?.oneThemePerSession ?? true;
      const globalMinusWords = (settings?.globalMinusWords as string[]) || [];

      const selectedThemes = themes.filter(t => selectedThemeIds.includes(t.id));
      
      let searchTerms: string[] = [];
      let themeMinusWords: string[] = [];

      if (selectedThemes.length > 0) {
        let themesToUse = selectedThemes;
        if (oneThemePerSession) {
          themesToUse = [selectedThemes[Math.floor(Math.random() * selectedThemes.length)]];
        }

        searchTerms = themesToUse.flatMap(t => {
          const ru = activeLanguages.includes('ru') ? t.keywords.ru : [];
          const ua = activeLanguages.includes('ua') ? t.keywords.ua : [];
          return [...ru, ...ua];
        });
        
        themeMinusWords = themesToUse.flatMap(t => t.minusWords);
      }

      if (randomizeKeys && searchTerms.length > 0) {
        searchTerms = searchTerms.sort(() => Math.random() - 0.5);
      }

      // Fallback if no themes or keywords
      if (searchTerms.length === 0) {
        searchTerms = ['нерухомість', 'будівництво', 'IT'];
      }

      const allMinusWords = Array.from(new Set([...globalMinusWords, ...themeMinusWords]));
      const maxResults = 50; // M4 cap

      await job.updateProgress(10);

      // ─── 3. Run platform parser ────────────────────────────────────────────
      let rawLeads: RawLead[] = [];
      let parserError: string | undefined;

      try {
        emitParserProgress({
          platform,
          found: 0,
          saved: 0,
          duplicates: 0,
          message: `Starting ${platform} parser...`,
        });

        switch (platform) {
          case Platform.Threads: {
            const parser = new ThreadsParser({
              keywords: searchTerms,
              minusWords: allMinusWords,
              maxResults,
              sessionUser: settings?.metaLogin ?? process.env.THREADS_USER,
              sessionPass: settings?.metaPass ?? process.env.THREADS_PASS,
              onBlock: async (reason, waitMs) => {
                await onParserBlocked(reason, waitMs, platform);
              },
            });
            const result = await parser.run();
            rawLeads = result.leads;

            if (result.error) {
              parserError = result.error;
              console.warn(`[ParseWorker] Parser warning: ${result.error}`);
            }
            break;
          }

          case Platform.LinkedIn: {
            const parser = new LinkedInParser({
              query: searchTerms.join(' OR '),
              apifyToken: settings?.linkedinApi ?? undefined,
            });
            const result = await parser.run();
            rawLeads = result.leads;
            break;
          }

          case Platform.X:
          case Platform.Facebook:
            console.log(`[ParseWorker] ${platform} — not implemented (M5)`);
            emitParserDone({ platform, total: 0, saved: 0, jobId: job.id });
            return { platform, found: 0, saved: 0, duplicates: 0, skipped: true };
        }
      } catch (err) {
        const isBlocked = err instanceof BlockedError;
        const msg = err instanceof Error ? err.message : String(err);

        console.error(`[ParseWorker] Parser error for ${platform}:`, msg);

        await sendCriticalAlert(isBlocked ? 'parser_blocked' : 'parser_error', {
          platform,
          message: msg,
        }).catch(() => {});

        await prisma.activity.create({
          data: {
            type: 'parser_error',
            message: `Помилка парсера ${platform}: ${msg.slice(0, 200)}`,
            metadata: { platform, error: msg, jobId: job.id },
          },
        }).catch(() => {});

        throw err; // BullMQ will retry based on job options
      }

      await job.updateProgress(50);

      // ─── 4. Deduplicate ────────────────────────────────────────────────────
      const { newLeads, duplicates } = await deduplicateLeads(rawLeads);
      console.log(
        `[ParseWorker] ${platform}: found=${rawLeads.length} new=${newLeads.length} dupes=${duplicates}`,
      );

      emitParserProgress({
        platform,
        found: rawLeads.length,
        saved: 0,
        duplicates,
        message: `Deduplication done — ${newLeads.length} new leads`,
      });

      // ─── 5. Save to DB ─────────────────────────────────────────────────────
      const savedIds: string[] = [];

      for (const raw of newLeads) {
        try {
          const lead = await prisma.lead.create({
            data: {
              name: raw.name,
              company: raw.company,
              position: raw.position,
              avatar: raw.avatar ?? null,
              platform: raw.platform,
              email: raw.email ?? `unknown-${Date.now()}-${Math.random().toString(36).slice(2)}@placeholder.swarm`,
              phone: raw.phone ?? null,
              location: raw.location ?? null,
              platformId: raw.platformId ?? null,
              sourceUrl: raw.sourceUrl ?? null,
              history: {
                create: {
                  action: 'Scraped',
                  note: `Знайдено через ${raw.platform} парсер`,
                },
              },
            },
          });
          savedIds.push(lead.id);
        } catch (err) {
          // Unique constraint violation = duplicate slipped through — ignore
          if ((err as NodeJS.ErrnoException).code !== 'P2002') {
            console.warn('[ParseWorker] Failed to save lead:', err);
          }
        }
      }

      await job.updateProgress(75);

      // ─── 6. Activity log + WS events ───────────────────────────────────────
      if (savedIds.length > 0 || rawLeads.length > 0) {
        const actMsg =
          savedIds.length > 0
            ? `Знайдено ${savedIds.length} нових лідів у ${platform}`
            : `Парсинг ${platform} завершено — нових лідів немає`;

        const activity = await prisma.activity.create({
          data: {
            type: 'lead_scraped',
            message: actMsg,
            metadata: {
              platform,
              found: rawLeads.length,
              saved: savedIds.length,
              duplicates,
              jobId: job.id,
              ...(parserError ? { warning: parserError } : {}),
            },
          },
        });

        emitActivity({
          id: activity.id,
          type: activity.type,
          message: activity.message,
          metadata: activity.metadata as Record<string, unknown>,
          createdAt: activity.createdAt.toISOString(),
        });
      }

      emitParserDone({
        platform,
        total: rawLeads.length,
        saved: savedIds.length,
        jobId: job.id,
      });

      // ─── 7. Auto-score ─────────────────────────────────────────────────────
      if (settings?.autoScore && savedIds.length > 0) {
        await scoreQueue.addBulk(
          savedIds.map((id) => ({
            name: `score-${id}`,
            data: { leadId: id },
            opts: { removeOnComplete: 100, attempts: 2, backoff: { type: 'exponential', delay: 5000 } },
          })),
        );
        console.log(`[ParseWorker] Queued ${savedIds.length} leads for AI scoring`);
      }

      await job.updateProgress(100);

      return {
        platform,
        found: rawLeads.length,
        saved: savedIds.length,
        duplicates,
        jobId: job.id,
      };
    },
    {
      connection: redis,
      concurrency: 1,          // one parse job at a time (stealth requirement)
      limiter: {
        max: 3,                 // max 3 parse jobs per hour
        duration: 60 * 60_000,
      },
    },
  );

  worker.on('completed', (job) => {
    console.log(`[ParseWorker] ✓ Job ${job.id}:`, job.returnvalue);
  });

  worker.on('failed', (job, err) => {
    console.error(`[ParseWorker] ✗ Job ${job?.id} failed:`, err.message);
  });

  return worker;
}
