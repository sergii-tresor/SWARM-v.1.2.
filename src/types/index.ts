export type Platform = 'LinkedIn' | 'Threads' | 'Facebook' | 'X';

export type LeadStatus = 'Scraped' | 'Scored' | 'Qualified' | 'Contacted' | 'Replied' | 'Converted' | 'Archived';

export type Segment = 'Hot' | 'Warm' | 'Cold';

export interface LeadHistoryEntry {
  id: string;
  action: string;
  note?: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  position: string;
  avatar?: string;
  platform: Platform;
  aiScore: number;
  status: LeadStatus;
  lastActivity: string;
  email: string;
  phone?: string;
  location?: string;
  platformId?: string;
  sourceUrl?: string;
  aiAnalysis: string;
  text: string; // Zero-Data-Loss: Original message content
  branch?: 'tresor' | 'landing' | 'unknown';

  // M5 scoring fields
  segment?: Segment;
  buyerType?: string;
  confidence: number;
  painPoints?: string[];
  suggestedMessage?: string;
  messageTemplate?: string;

  createdAt?: string;
  updatedAt?: string;

  history: LeadHistoryEntry[];
}

// ─── Dashboard metrics ────────────────────────────────────────────────────────

export interface DashboardMetrics {
  totalLeads: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  contacted: number;
  replied: number;
  converted: number;
  conversionRate: number;
  totalCostUsd: number;
  costPerLead: number;
  costPerHot: number;
  avgScoreAll: number;
  avgScoreHot: number;
  scoredTotal: number;
  deltas?: {
    totalLeads: number;
    hotLeads: number;
    contacted: number;
    conversionRate: number;
  };
}

export interface ConversionFunnel {
  rawLeads: number;
  pass1: number;
  pass2: number;
  final: number;
  contacted: number;
  replied: number;
  converted: number;
  pass1Rate: number;
  pass2Rate: number;
  finalRate: number;
  contactRate: number;
  replyRate: number;
  convertRate: number;
}

export interface DailyMetricPoint {
  date: string;
  parsed: number;
  scored: number;
  contacted: number;
  hotLeads: number;
  costUsd: number;
}

export interface SegmentDistribution {
  segment: Segment;
  count: number;
  pct: number;
  avgScore: number;
}

// ─── Lead filter ──────────────────────────────────────────────────────────────

export interface LeadFilter {
  segment?: Segment;
  buyerType?: string;
  platform?: Platform;
  status?: LeadStatus;
  minScore?: number;
  maxScore?: number;
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'aiScore' | 'lastActivity' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedLeads {
  leads: Lead[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type PostStatus = 'Draft' | 'Scheduled' | 'Published';

export interface Post {
  id: string;
  platform: Platform;
  content: string;
  status: PostStatus;
  publishTime: string;
  topic: string;
  audience: string;
  tone: string;
}

export interface Metric {
  label: string;
  value: string | number;
  delta?: number;
  suffix?: string;
}

export interface Activity {
  id: string;
  type: 'lead_scraped' | 'lead_scored' | 'post_generated' | 'status_changed';
  message: string;
  time: string;
}

// ─── Instagram Parser Redesign ────────────────────────────────────────────────

export type Language = 'ru' | 'ua';

export interface Theme {
  id: string;
  title: string;
  isCustom?: boolean;
  keywords: Record<Language, string[]>;
  minusWords: string[];
}

export interface SearchConfig {
  themes: Theme[];
  selectedThemeIds: string[];
  activeLanguages: Language[];
  globalMinusWords: string[];
  region: 'UA';
  parsingStrategy: {
    oneThemePerSession: boolean;
    randomizeKeys: boolean;
    intervalRange: [number, number];
  };
}
