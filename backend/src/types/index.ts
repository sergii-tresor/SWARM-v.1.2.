import { Request } from 'express';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: string; // admin email
  iat?: number;
  exp?: number;
}

// Extend Express Request with authenticated admin
export interface AuthRequest extends Request {
  admin?: JwtPayload;
}

// ─── Enums (mirrored from prisma/schema.prisma) ───────────────────────────────
// Defined here locally so they work before Prisma is generated.
// After `npm run db:generate`, you can optionally re-export from @prisma/client.

export enum Platform {
  LinkedIn = 'LinkedIn',
  Threads = 'Threads',
  Facebook = 'Facebook',
  X = 'X',
}

export enum LeadStatus {
  Scraped = 'Scraped',
  Scored = 'Scored',
  Qualified = 'Qualified',
  Contacted = 'Contacted',
  Replied = 'Replied',
  Converted = 'Converted',
  Archived = 'Archived',
  NEEDS_REVIEW = 'NEEDS_REVIEW',
}

export enum PostStatus {
  Draft = 'Draft',
  Scheduled = 'Scheduled',
  Published = 'Published',
}

export enum ActivityType {
  lead_scraped = 'lead_scraped',
  lead_scored = 'lead_scored',
  post_generated = 'post_generated',
  status_changed = 'status_changed',
}

// ─── API response shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Leads ────────────────────────────────────────────────────────────────────

export interface LeadFilters {
  search?: string;
  platform?: Platform;
  status?: LeadStatus;
  minScore?: number;
  maxScore?: number;
  page?: number;
  pageSize?: number;
  sort?: 'aiScore' | 'lastActivity' | 'createdAt';
  order?: 'asc' | 'desc';
}

// ─── Parsers ──────────────────────────────────────────────────────────────────

export interface RawLead {
  name: string;
  company: string;
  position: string;
  avatar?: string;
  platform: Platform;
  email?: string;
  phone?: string;
  location?: string;
  platformId?: string;
  sourceUrl?: string;
}

export interface ParserResult {
  platform: Platform;
  found: number;
  saved: number;
  duplicates: number;
  errors: string[];
}

// ─── AI ───────────────────────────────────────────────────────────────────────

export interface ScoringInput {
  name: string;
  company: string;
  position: string;
  platform: Platform;
  location?: string;
  sourceUrl?: string;
  industries: string[]; // from Settings
}

export interface ScoringResult {
  score: number;      // 0.0 – 10.0
  analysis: string;   // human-readable explanation
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardMetrics {
  totalLeads: number;
  aiScoredPct: number;
  pipelineActive: number;
  conversionPct: number;
  deltas: {
    totalLeads: number;
    aiScoredPct: number;
    pipelineActive: number;
    conversionPct: number;
  };
}

export interface ChartDataPoint {
  date: string;
  leads: number;
  conversion: string;
}

export interface PlatformStat {
  name: string;
  value: number;
  color: string;
}
