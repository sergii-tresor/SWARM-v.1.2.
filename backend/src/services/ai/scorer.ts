import { GoogleGenAI, Type } from "@google/genai";
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from '../../config/prisma';
import { LeadStatus } from '../../types';

// Initialize SDKs
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || '' });

const SYSTEM_INSTRUCTION = `You are a Senior Business Development Analyst. 
Your task is to classify incoming lead messages into one of two business branches:
1. Tresor.tech: Focuses on iGaming, gambling, global SEO, and traffic requests.
2. Landing.ua: Focuses on Digital marketing in Ukraine, landing page development, and local promotion.

Evaluate the message relevance, calculate a heat score (0.0-10.0), and determine your confidence level (0.0-1.0).
Return ONLY valid JSON structure: {"branch": "tresor" | "landing" | "unknown", "score": number, "confidence": number, "reasoning": "string", "suggested_status": "Qualified" | "Scored"}`;

const SCORING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    branch: { type: Type.STRING, enum: ["tresor", "landing", "unknown"] },
    score: { type: Type.NUMBER },
    confidence: { type: Type.NUMBER },
    reasoning: { type: Type.STRING },
    suggested_status: { type: Type.STRING, enum: ["Qualified", "Scored"] },
  },
  required: ["branch", "score", "confidence", "reasoning", "suggested_status"],
};

export class ScorerService {
  static async scoreBatch(leadIds: string[]): Promise<void> {
    if (leadIds.length === 0) return;

    const leads = await prisma.lead.findMany({
      where: { id: { in: leadIds }, text: { not: '' } },
    });

    if (leads.length === 0) return;

    const batchInput = leads.map((l, i) => `ID: ${i} | Message: "${l.text}"`).join('\n---\n');

    let results: any[] = [];
    let usedModel = "claude-3-5-sonnet-20240620";

    try {
      // 1. Try Anthropic 3.5 Sonnet
      const message = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20240620",
        max_tokens: 1000,
        temperature: 0,
        system: SYSTEM_INSTRUCTION,
        messages: [
          { role: "user", content: `Analyze these ${leads.length} lead messages and return a JSON array of results:\n\n${batchInput}` }
        ]
      });

      const textResponse = (message.content[0] as any).text || '[]';
      // Extract array from markdown if present
      const jsonMatch = textResponse.match(/\[[\s\S]*\]/);
      const jsonStr = jsonMatch ? jsonMatch[0] : textResponse.replace(/```json\n?/, '').replace(/```\n?/, '');
      results = JSON.parse(jsonStr);

    } catch (anthropicError: any) {
      console.warn(`[Scorer] Anthropic failed: ${anthropicError.message}. Falling back to Gemini...`);
      usedModel = "gemini-3.1-pro-preview";
      
      let retryCount = 0;
      let success = false;
      while (retryCount < 3 && !success) {
        try {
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
          results = JSON.parse(response.text || '[]');
          success = true;
        } catch (geminiError: any) {
          if (geminiError?.status === 429 || geminiError?.message?.includes('429')) {
             console.warn(`[Scorer] Gemini Rate limit hit. Waiting 30s before retry (Attempt ${retryCount + 1}/3)...`);
             await new Promise(res => setTimeout(res, 31000));
             retryCount++;
          } else {
             console.error(`[Scorer] Gemini error:`, geminiError);
             break;
          }
        }
      }
    }

    if (!Array.isArray(results) || results.length === 0) {
      console.error(`[Scorer] Both engines failed or returned empty. Leaving leads as Scraped (Zero-Data-Loss).`);
      return;
    }

    // Update leads
    await Promise.all(
      results.map(async (result: any, index: number) => {
        const lead = leads[index];
        if (!lead) return;

        let finalStatus = result.suggested_status || "Scored";
        let finalAnalysis = result.reasoning || "No reasoning provided";

        if (result.confidence < 0.75) {
          finalStatus = "NEEDS_REVIEW";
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

    console.log(`[Scorer] Batch of ${leads.length} leads processed via ${usedModel}.`);
  }
}
