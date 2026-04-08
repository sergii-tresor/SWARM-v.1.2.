"use strict";
/**
 * SWARM Shared Types — Lead Entity
 * Mapped to Prisma schema with business logic aliases
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapPrismaToILead = mapPrismaToILead;
/**
 * Helper to map Prisma Lead to ILead
 */
function mapPrismaToILead(prismaLead) {
    const lead = prismaLead;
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
        platform: lead.platform,
        email: lead.email,
        phone: lead.phone,
        location: lead.location,
        scoring: {
            status: lead.status,
            score: lead.aiScore,
            confidence: lead.confidence ?? 0,
            analysis: lead.aiAnalysis,
        },
        createdAt: lead.createdAt,
        updatedAt: lead.updatedAt,
    };
}
