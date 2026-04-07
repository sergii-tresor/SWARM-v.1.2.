/**
 * Threads Parser — Playwright-based scraper for threads.net
 *
 * Strategy:
 *   1. Search threads.net for keyword-based posts
 *   2. Extract author profiles from results
 *   3. Map to RawLead format
 *
 * Status: ACTIVE (M2 — returns empty until M4 full implementation)
 * M4 will add: keyword-driven search, full profile extraction, pagination
 */
import { RawLead, Platform } from '../../types';

export interface ThreadsParserOptions {
  keywords: string[];  // e.g. ['будівництво', 'нерухомість', 'B2B']
  minusWords?: string[];
  maxResults?: number;
  sessionUser?: string;
  sessionPass?: string;
  onBlock?: (reason: string, waitMs: number) => Promise<void>;
}

export interface ThreadsParserResult {
  leads: RawLead[];
  error?: string;
}

export class ThreadsParser {
  private options: ThreadsParserOptions;

  constructor(options: ThreadsParserOptions) {
    this.options = {
      maxResults: 20,
      ...options,
    };
  }

  /**
   * Run the parser.
   * M2: Returns empty result — structure is ready for M4.
   * M4 will implement full Playwright scraping.
   */
  async run(): Promise<ThreadsParserResult> {
    console.log(`[ThreadsParser] TODO (M4): scrape Threads for keywords: ${this.options.keywords.join(', ')}`);

    // M4 implementation will:
    // 1. Launch Playwright with randomized user-agent
    // 2. Navigate to https://www.threads.net/search/?q={keyword}
    // 3. Extract post authors: name, bio (company + position hint), profileUrl
    // 4. Visit each profile page for full details
    // 5. Extract email if visible, location, follower count
    // 6. Return RawLead[] with platformId = threads username

    return {
      leads: [],
    };
  }

  /**
   * Map a raw Threads profile to RawLead.
   * Will be used in M4.
   */
  static mapProfile(profile: {
    displayName: string;
    username: string;
    bio?: string;
    profileUrl: string;
  }): RawLead {
    // Bio often contains "Company | Position" or "Position at Company"
    const [position, company] = ThreadsParser.parseBio(profile.bio ?? '');

    return {
      name: profile.displayName,
      company: company || 'Unknown',
      position: position || 'Unknown',
      platform: Platform.Threads,
      platformId: profile.username,
      sourceUrl: profile.profileUrl,
    };
  }

  private static parseBio(bio: string): [string, string] {
    // Pattern: "CEO at Kyiv Dev" or "Kyiv Dev | CEO"
    const atMatch = bio.match(/^(.+?)\s+at\s+(.+)/i);
    if (atMatch) return [atMatch[1].trim(), atMatch[2].trim()];

    const pipeMatch = bio.match(/^(.+?)\s*\|\s*(.+)/);
    if (pipeMatch) return [pipeMatch[2].trim(), pipeMatch[1].trim()];

    return [bio.slice(0, 50), ''];
  }
}
