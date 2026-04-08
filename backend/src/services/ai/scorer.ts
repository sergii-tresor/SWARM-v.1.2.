import { GoogleGenAI, Type } from "@google/genai";
import { prisma } from '../../config/prisma';
import { LeadStatus } from '../../types';

/**
 * Gemini AI Scorer — uses Gemini 3.1 Pro for high-quality lead analysis.
 * Classifies leads into Tresor.tech (iGaming) or Landing.ua (Digital) branches.
 */

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `You are a Senior Business Development Analyst. 
Your task is to classify incoming lead messages into one of two business branches:
1. Tresor.tech: Focuses on iGaming, gambling, global SEO, and traffic requests.
2. Landing.ua: Focuses on Digital marketing in Ukraine, landing page development, and local promotion.

Evaluate the message relevance, calculate a heat score (0.0-10.0), and determine your confidence level (0.0-1.0).
Return ONLY valid JSON.`;

const SCORING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    branch: {
      type: Type.STRING,
      enum: ["tresor", "landing", "unknown"],
      description: "The business branch the lead belongs to.",
    },
    score: {
      type: Type.NUMBER,
      description: "Heat score from 0.0 to 10.0.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence level from 0.0 to 1.0.",
    },
    reasoning: {
      type: Type.STRING,
      description: "One sentence explanation of the score.",
    },
    suggested_status: {
      type: Type.STRING,
      enum: ["Qualified", "Scored"],
      description: "Recommended status for the lead.",
    },
  },
  required: ["branch", "score", "confidence", "reasoning", "suggested_status"],
};

export class ScorerService {
  /**
   * Scores a single lead by ID.
   */
  static async scoreLead(leadId: string): Promise<void> {
    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead || !lead.text) {
      console.warn(`[Scorer] Lead ${leadId} not found or has no text.`);
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze this lead message: "${lead.text}"`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: SCORING_SCHEMA,
        },
      });

      const result = JSON.parse(response.text || '{}');
      
      // Confidence threshold logic
      let finalStatus: LeadStatus = result.suggested_status as LeadStatus;
      let finalAnalysis = result.reasoning;

      if (result.confidence < 0.75) {
        finalStatus = LeadStatus.NEEDS_REVIEW;
        finalAnalysis = `[LOW_CONFIDENCE] ${result.reasoning}`;
      }

      await prisma.lead.update({
        where: { id: leadId },
        data: {
          aiScore: result.score,
          confidence: result.confidence,
          branch: result.branch,
          status: finalStatus,
          aiAnalysis: finalAnalysis,
        },
      });

      console.log(`[Scorer] Lead ${leadId} scored: ${result.score} (${result.branch})`);

    } catch (error) {
      console.error(`[Scorer] Error scoring lead ${leadId}:`, error);
    }
  }

  /**
   * Scores a batch of leads for efficiency.
   */
  static async scoreBatch(leadIds: string[]): Promise<void> {
    if (leadIds.length === 0) return;

    const leads = await prisma.lead.findMany({
      where: { id: { in: leadIds }, text: { not: '' } },
    });

    if (leads.length === 0) return;

    let retryCount = 0;
    while (retryCount < 3) {
      try {
      const batchInput = leads.map((l, i) => `ID: ${i} | Message: "${l.text}"`).join('\n---\n');

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze these ${leads.length} lead messages and return an array of results:\n\n${batchInput}`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: SCORING_SCHEMA,
          },
        },
      });

      const results = JSON.parse(response.text || '[]');

      // Update leads in parallel
      await Promise.all(
        results.map(async (result: { suggested_status: string; reasoning: string; score: number; confidence: number }, index: number) => {
          const lead = leads[index];
          if (!lead) return;

          let finalStatus: LeadStatus = result.suggested_status as LeadStatus;
          let finalAnalysis = result.reasoning;

          if (result.confidence < 0.75) {
            finalStatus = LeadStatus.NEEDS_REVIEW;
            finalAnalysis = `[LOW_CONFIDENCE] ${result.reasoning}`;
          }

          await prisma.lead.update({
            where: { id: lead.id },
            data: {
              aiScore: result.score,
              confidence: result.confidence,
              branch: result.branch,
              status: finalStatus,
              aiAnalysis: finalAnalysis,
            },
          });
        })
      );

      console.log(`[Scorer] Batch of ${leads.length} leads processed.`);
      break; 
    } catch (error: any) {
      if (error?.status === 429 || error?.message?.includes('429')) {
        console.warn(`[Scorer] Rate limit hit. Waiting 30s before retry (Attempt ${retryCount + 1}/3)...`);
        await new Promise(res => setTimeout(res, 31000));
        retryCount++;
      } else {
        console.error(`[Scorer] Error in batch scoring:`, error);
        break;
      }
    }
    }
  }
}
