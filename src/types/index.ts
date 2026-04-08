export type Platform = 'LinkedIn' | 'Facebook' | 'Threads' | 'X' | string;
export enum LeadStatus { Scraped = 'Scraped', NeedsReview = 'NEEDS_REVIEW', Qualified = 'Qualified', Scored = 'Scored' } 
export type Segment = 'Hot' | 'Warm' | 'Cold';
export type Language = 'ru' | 'en' | 'ua';
export interface Theme { 
  id: string; 
  name?: string; 
  title?: string;
  isCustom?: boolean;
  minusWords?: string[];
  keywords?: {
    ru: string[];
    ua: string[];
    en?: string[];
  }
}
export interface Post { id: string; platform?: string; publishTime?: string | Date | any; content?: string; status?: string; topic?: string; tone?: string; }
export interface Lead {
  id: string;
  name?: string;
  company?: string;
  position?: string;
  avatar?: string;
  platform: Platform;
  aiScore: number;
  status: LeadStatus | string;
  lastActivity?: string;
  email?: string;
  phone?: string;
  location?: string;
  content?: string;
  text?: string;
  confidence?: number;
  aiAnalysis?: string;
  branch?: string;
  sourceUrl?: string;
  segment?: Segment;
}
