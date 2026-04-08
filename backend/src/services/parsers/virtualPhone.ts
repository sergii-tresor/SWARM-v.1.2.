import { prisma } from '../../config/prisma';
import { Platform, LeadStatus } from '../../types';
import { ILead, mapPrismaToILead } from '../../../../shared/types/lead';

/**
 * VirtualPhoneService — Ingestion layer for browser/mobile-captured data.
 * Implements Zero-Data-Loss and Remediation strategies.
 */
export class VirtualPhoneService {
  /**
   * Ingests raw data from the browser/extension.
   * Performs strict mapping and handles missing critical data.
   */
  static async ingestFromBrowser(rawData: Record<string, unknown>): Promise<ILead> {
    console.log('[VirtualPhone] Ingesting raw data:', JSON.stringify(rawData));
    const data = rawData as Record<string, any>;

    try {
      // 1. Mapping Logic
      const mappedData = {
        avatar: data.avatarUrl || null,      // Photo
        platformId: data.platformId || null, // Nick
        name: data.fullName || 'Unknown Name', // Name
        text: data.rawMessageBody || '',     // Text (CRITICAL)
        sourceUrl: data.currentUrl || null,  // Link
        platform: (data.platform as Platform) || Platform.Threads,
        company: data.company || 'Unknown Company',
        position: data.position || 'Unknown Position',
        email: data.email || 'pending@swarm-ai.com', // Placeholder if missing
      };

      // 2. Zero-Data-Loss & Remediation Strategy
      let aiAnalysis = '';
      const status: LeadStatus = LeadStatus.Scraped;

      if (!mappedData.text || mappedData.text.trim() === '') {
        console.warn('[VirtualPhone] Missing rawMessageBody. Tagging for remediation.');
        aiAnalysis = '[NEEDS_REMEDIATION] Missing original message body at ingestion.';
        mappedData.text = '[EMPTY_MESSAGE]'; // Placeholder to satisfy DB constraint
      }

      // 3. Persistence
      const lead = await prisma.lead.upsert({
        where: {
          platform_platformId: {
            platform: mappedData.platform,
            platformId: mappedData.platformId || `temp_${Date.now()}`,
          },
        },
        update: {
          name: mappedData.name,
          avatar: mappedData.avatar,
          text: mappedData.text,
          sourceUrl: mappedData.sourceUrl,
          aiAnalysis: aiAnalysis ? { set: aiAnalysis } : undefined,
        },
        create: {
          ...mappedData,
          status,
          aiAnalysis,
        },
      });

      // 4. Return mapped business entity
      return mapPrismaToILead(lead);

    } catch (error) {
      // Zero-Data-Loss: Log everything, throw nothing that would drop the data
      console.error('[VirtualPhone] CRITICAL INGESTION ERROR:', error);
      
      // Attempt emergency save if the above failed (e.g. unique constraint issues)
      try {
        const emergencyLead = await prisma.lead.create({
          data: {
            name: rawData.fullName || 'EMERGENCY_SAVE',
            company: 'RECOVERY',
            position: 'RECOVERY',
            platform: Platform.Threads,
            email: `recovery_${Date.now()}@swarm-ai.com`,
            text: JSON.stringify(rawData), // Save EVERYTHING in the text field
            status: LeadStatus.Scraped,
            aiAnalysis: `[CRITICAL_RECOVERY] ${error instanceof Error ? error.message : 'Unknown error'}`,
          }
        });
        return mapPrismaToILead(emergencyLead);
      } catch (finalError) {
        console.error('[VirtualPhone] FATAL: Could not even perform emergency save.', finalError);
        throw finalError; // If we reach here, the DB is likely down
      }
    }
  }
}
