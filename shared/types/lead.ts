/**
 * SWARM Shared Types — Lead Entity
 * Mapped to Prisma schema with business logic aliases
 */

export type Platform = 'LinkedIn' | 'Threads' | 'Facebook' | 'X';

export type LeadStatus = 
  | 'Scraped' 
  | 'Scored' 
  | 'Qualified' 
  | 'Contacted' 
  | 'Replied' 
  | 'Converted' 
  | 'Archived';

export interface ILeadScoring {
  status: LeadStatus;
  score: number;
  confidence: number;
  analysis?: string | null;
}

export interface ILead {
  // --- Core Business Fields [Milestone 1] ---
  photo: string | null;     // Mapped from prisma.avatar
  nick: string | null;      // Mapped from prisma.platformId
  name: string;             // Mapped from prisma.name
  text: string;             // Mapped from prisma.text (Zero-Data-Loss)
  link: string | null;      // Mapped from prisma.sourceUrl
  branch: 'tresor' | 'landing' | 'unknown' | null;

  // --- Scoring & Status ---
  scoring: ILeadScoring;

  // --- Metadata & Contact ---
  id: string;
  company: string;
  position: string;
  platform: Platform;
  email: string;
  phone?: string | null;
  location?: string | null;
  
  createdAt: Date | string;
  updatedAt: Date | string;
}

/**
 * Helper to map Prisma Lead to ILead
 */
export function mapPrismaToILead(prismaLead: Record<string, unknown>): ILead {
  const lead = prismaLead as any;
  return {
    id: lead.id,
    photo: lead.avatar,
    nick: lead.platformId,
    name: lead.name,
    text: lead.text,
    link: lead.sourceUrl,
    branch: lead.branch,
    company: lead.company,
    position: lead.position,
    platform: lead.platform as Platform,
    email: lead.email,
    phone: lead.phone,
    location: lead.location,
    scoring: {
      status: lead.status as LeadStatus,
      score: lead.aiScore,
      confidence: lead.confidence ?? 0,
      analysis: lead.aiAnalysis,
    },
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}
