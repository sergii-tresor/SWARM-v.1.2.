import { Request, Response } from 'express';
import { z } from 'zod';
import Anthropic from '@anthropic-ai/sdk';
import { prisma } from '../config/prisma';
import { asyncHandler, AppError } from '../middleware/errorHandler';

const updateSettingsSchema = z.object({
  claudeKey: z.string().optional(),
  telegramToken: z.string().optional(),
  metaLogin: z.string().optional(),
  metaPass: z.string().optional(),
  xLogin: z.string().optional(),
  xPass: z.string().optional(),
  liLogin: z.string().optional(),
  liPass: z.string().optional(),
  minScore: z.number().min(0).max(10).optional(),
  themes: z.unknown().optional(),
  selectedThemeIds: z.array(z.string()).optional(),
  activeLanguages: z.array(z.string()).optional(),
  globalMinusWords: z.array(z.string()).optional(),
  oneThemePerSession: z.boolean().optional(),
  randomizeKeys: z.boolean().optional(),
  refreshMin: z.number().min(15).max(1440).optional(),
  refreshMax: z.number().min(15).max(1440).optional(),
  platforms: z.array(z.string()).optional(),
  emailAlerts: z.boolean().optional(),
  telegramAlerts: z.boolean().optional(),
  dailyDigest: z.boolean().optional(),
  digestEmail: z.string().email().optional().nullable(),
  dataRetention: z.number().min(30).max(365).optional(),
  autoScore: z.boolean().optional(),
  autoGenPosts: z.boolean().optional(),
});

// Mask sensitive keys for API response
const maskKey = (key: string | null | undefined): string | null => {
  if (!key) return null;
  if (key.length <= 8) return '••••••••';
  return key.slice(0, 6) + '••••••••' + key.slice(-4);
};

// ─── GET /settings ─────────────────────────────────────────────────────────────
export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });

  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        id: 'singleton',
        themes: [],
        selectedThemeIds: [],
        activeLanguages: ['ru'],
        globalMinusWords: [],
        oneThemePerSession: true,
        randomizeKeys: true,
        platforms: ['Threads'],
      },
    });
  }

  // Never expose raw API keys
  res.json({
    success: true,
    data: {
      ...settings,
      claudeKey: maskKey(settings.claudeKey),
      telegramToken: maskKey(settings.telegramToken),
      metaPass: maskKey(settings.metaPass),
      xPass: maskKey(settings.xPass),
      liPass: maskKey(settings.liPass),
    },
  });
});

// ─── PUT /settings ─────────────────────────────────────────────────────────────
export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const data = updateSettingsSchema.parse(req.body);

  // If key is masked (not changed), don't overwrite
  const isMasked = (v?: string | null) => v?.includes('••••');

  const updateData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' && isMasked(value)) continue;
    if (value !== undefined) updateData[key] = value;
  }

  const settings = await prisma.settings.upsert({
    where: { id: 'singleton' },
    update: updateData,
    create: { id: 'singleton', ...updateData },
  });

  res.json({
    success: true,
    data: {
      ...settings,
      claudeKey: maskKey(settings.claudeKey),
      telegramToken: maskKey(settings.telegramToken),
      metaPass: maskKey(settings.metaPass),
      xPass: maskKey(settings.xPass),
      liPass: maskKey(settings.liPass),
    },
    message: 'Settings saved',
  });
});

// ─── POST /settings/test/claude ────────────────────────────────────────────────
export const testClaudeConnection = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });

  if (!settings?.claudeKey) {
    res.json({ success: false, data: { ok: false, error: 'Claude API key not set' } });
    return;
  }

  try {
    const client = new Anthropic({ apiKey: settings.claudeKey });
    await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 10,
      messages: [{ role: 'user', content: 'ping' }],
    });
    res.json({ success: true, data: { ok: true } });
  } catch (err) {
    res.json({ success: false, data: { ok: false, error: (err as Error).message } });
  }
});

// ─── POST /settings/test/telegram ──────────────────────────────────────────────
export const testTelegramConnection = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });

  if (!settings?.telegramToken) {
    res.json({ success: false, data: { ok: false, error: 'Telegram token not set' } });
    return;
  }

  try {
    const resp = await fetch(
      `https://api.telegram.org/bot${settings.telegramToken}/getMe`,
    );
    const json = (await resp.json()) as { ok: boolean; result?: { username?: string } };
    if (json.ok) {
      res.json({ success: true, data: { ok: true, botName: json.result?.username } });
    } else {
      res.json({ success: false, data: { ok: false, error: 'Invalid token' } });
    }
  } catch (err) {
    res.json({ success: false, data: { ok: false, error: (err as Error).message } });
  }
});

// ─── POST /settings/restore ───────────────────────────────────────────────────
const backupLeadSchema = z.object({
  id: z.string(),
  name: z.string(),
  company: z.string(),
  position: z.string(),
  email: z.string().email(),
  platform: z.string(),
  phone: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  sourceUrl: z.string().nullable().optional(),
  aiScore: z.number().optional(),
  aiAnalysis: z.string().nullable().optional(),
  status: z.string().optional(),
  createdAt: z.string().optional(),
});

const restoreSchema = z.object({
  leads: z.array(backupLeadSchema).optional(),
  posts: z.array(z.record(z.unknown())).optional(),
  dryRun: z.boolean().optional().default(false),
});

export const restoreBackup = asyncHandler(async (req: Request, res: Response) => {
  const { leads, posts, dryRun } = restoreSchema.parse(req.body);

  if (!leads && !posts) {
    throw new AppError('Backup must contain at least leads or posts array', 400);
  }

  if (dryRun) {
    res.json({
      success: true,
      data: {
        dryRun: true,
        leadsToRestore: leads?.length ?? 0,
        postsToRestore: posts?.length ?? 0,
      },
    });
    return;
  }

  let leadsRestored = 0;
  let postsRestored = 0;

  if (leads?.length) {
    for (const l of leads) {
      await prisma.lead.upsert({
        where: { id: l.id },
        update: {},           // Don't overwrite existing leads
        create: {
          id: l.id,
          name: l.name,
          company: l.company,
          position: l.position,
          email: l.email,
          platform: l.platform as string,
          phone: l.phone ?? null,
          location: l.location ?? null,
          sourceUrl: l.sourceUrl ?? null,
          aiScore: l.aiScore ?? 0,
          aiAnalysis: l.aiAnalysis ?? null,
          status: (l.status as string) ?? 'Scraped',
          createdAt: l.createdAt ? new Date(l.createdAt) : new Date(),
        },
      });
      leadsRestored++;
    }
  }

  if (posts?.length) {
    for (const p of posts) {
      try {
        await prisma.post.upsert({
          where: { id: p.id as string },
          update: {},
          create: p as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        });
        postsRestored++;
      } catch {
        // Skip posts with missing required fields
      }
    }
  }

  res.json({
    success: true,
    data: { leadsRestored, postsRestored },
    message: `Restored ${leadsRestored} leads and ${postsRestored} posts`,
  });
});

export const generateKeywords = asyncHandler(async (req: Request, res: Response) => {
  const { theme, languages = ['ru', 'ua'] } = z.object({ 
    theme: z.string(),
    languages: z.array(z.string()).optional()
  }).parse(req.body);

  const settings = await prisma.settings.findUnique({ where: { id: 'singleton' } });

  if (!settings?.claudeKey) {
    throw new AppError('Claude API key not set', 400);
  }

  const anthropic = new Anthropic({ apiKey: settings.claudeKey });

  const prompt = `You are an Instagram lead generation expert for the Ukrainian market.
Theme: "${theme}"
Languages: ${languages.join(', ')}

Task:
1. Generate 5-7 high-frequency keywords that indicate a user is looking for services/help in this topic.
2. Keywords should be intent-focused (e.g., "нужен", "ищу", "заказать").
3. Generate keywords in the requested languages.
4. Generate 10-15 theme-specific minus words to filter out educational content, DIY, vacancies, and general noise.

Output ONLY a JSON object with this structure:
{
  "keywords": {
    "ru": ["key1", "key2", ...],
    "ua": ["key1", "key2", ...]
  },
  "minusWords": ["minus1", "minus2", ...]
}`;

  const response = await anthropic.messages.create({
    model: 'claude-3-haiku-20240307',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = response.content[0].type === 'text' ? response.content[0].text : '';
  const match = content.match(/\{[\s\S]*\}/);
  const data = match ? JSON.parse(match[0]) : { keywords: { ru: [], ua: [] }, minusWords: [] };

  res.json({ success: true, data });
});

// ─── GET /settings/backup ──────────────────────────────────────────────────────
export const exportBackup = asyncHandler(async (_req: Request, res: Response) => {
  const [leads, posts, activities] = await Promise.all([
    prisma.lead.findMany({ include: { history: true } }),
    prisma.post.findMany(),
    prisma.activity.findMany({ orderBy: { createdAt: 'desc' }, take: 1000 }),
  ]);

  const backup = {
    exportedAt: new Date().toISOString(),
    leads,
    posts,
    activities,
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="swarm-backup-${Date.now()}.json"`);
  res.send(JSON.stringify(backup, null, 2));
});
