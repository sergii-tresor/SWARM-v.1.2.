import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';

// Load Environment Configuration
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();
const app = express();

const PORT = process.env.PORT || 4312;

app.use(cors({ origin: '*' })); // Open CORS for local integration
app.use(express.json());

// Main Lead Fetch API
app.get('/api/v1/leads', async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(leads);
  } catch (error) {
    console.error('[API] Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// Main Metrics Fetch API
app.get('/api/v1/metrics', async (req, res) => {
  try {
    const leads = await prisma.lead.findMany();
    const totalLeads = leads.length;
    const hotLeads = leads.filter(l => l.aiScore >= 8).length;
    const warmLeads = leads.filter(l => l.aiScore >= 4 && l.aiScore < 8).length;
    const contacted = leads.filter(l => l.status === 'Contacted' || l.status === 'Replied' || l.status === 'Converted').length;
    const passed = leads.filter(l => l.status === 'Qualified' || l.status === 'Scored').length;
    res.json({
      totalLeads,
      hotLeads,
      warmLeads,
      contacted,
      conversionRate: totalLeads ? ((contacted / totalLeads) * 100).toFixed(1) : 0,
      avgHotScore: hotLeads ? (leads.filter(l => l.aiScore >= 8).reduce((a, b) => a + b.aiScore, 0) / hotLeads).toFixed(1) : 0,
      costPerLead: 0.025,
      totalAiCost: totalLeads * 0.025,
      passed,
      quarantined: leads.filter(l => l.status === 'NEEDS_REVIEW').length
    });
  } catch (error) {
    console.error('[API] Error computing metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

app.listen(PORT, () => {
  console.log(`[SWARM AI] Engine backend listening on http://localhost:${PORT}`);
});
