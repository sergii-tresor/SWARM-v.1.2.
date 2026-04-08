import { PrismaClient } from '@prisma/client';
import { VirtualPhoneService } from '../services/parsers/virtualPhone';
import { ScorerService } from '../services/ai/scorer';
import { exportBatchToObsidian } from '../../../src/lib/audit';

const prisma = new PrismaClient();

const IGAMING_CASES = [
  {
    rawMessageBody: "Hey, looking for global SEO services and traffic generation for our new crypto gambling platform.",
    fullName: "Alex Rivera",
    email: "alex@cryptobet.io",
    platform: "LinkedIn"
  },
  {
    rawMessageBody: "We want to scale our iGaming operations in LatAm, do you handle high-volume traffic?",
    fullName: "Sarah Connor",
    email: "sarah.c@betscale.net",
    platform: "LinkedIn"
  },
  {
    rawMessageBody: "Need an agency for betting traffic, focusing on CPA deals. Let me know your capacity.",
    fullName: "Mike Ross",
    email: "mike@trafficmasters.com",
    platform: "Facebook"
  }
];

const DIGITAL_CASES = [
  {
    rawMessageBody: "Шукаємо команду для розробки лендінгу під івент у Києві та налаштування таргетованої реклами.",
    fullName: "Oksana P.",
    email: "oksana@eventua.com",
    platform: "Facebook"
  },
  {
    rawMessageBody: "Треба промо для локального бізнесу в Україні. Створення сайту на Tilda та SMM.",
    fullName: "Dmytro L.",
    email: "dmytro@kyivbiz.ua",
    platform: "Threads"
  }
];

async function main() {
  console.log("=== SWARM MILESTONE 1.1 IGNITION ===");
  
  // 1. Clear Lead table
  console.log("Clearing Lead table...");
  await prisma.lead.deleteMany({});
  
  // 2. Inject cases
  console.log("Injecting 5 test cases via VirtualPhoneService...");
  const cases = [...IGAMING_CASES, ...DIGITAL_CASES];
  const ingestedIds: string[] = [];
  
  for (const c of cases) {
    const data = {
      ...c,
      platformId: `test_id_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      company: "Test Co",
      position: "Marketing",
      currentUrl: "http://example.com"
    };
    const lead = await VirtualPhoneService.ingestFromBrowser(data);
    ingestedIds.push(lead.id);
  }
  
  // 3. Batch Scoring
  console.log("Running batch scoring...");
  await ScorerService.scoreBatch(ingestedIds);
  
  // 4. Verification and Export
  const leads = await prisma.lead.findMany();
  exportBatchToObsidian(leads as any).then(exportStatus => {
    
    // Status Math Calculation
    const total = leads.length;
    const scoredCount = leads.filter(l => l.status === "Scored" || l.status === "Qualified").length;
    const quarantinedCount = leads.filter(l => l.status === "NEEDS_REVIEW").length;
    const validMath = total === (scoredCount + quarantinedCount);
    
    console.log(`\n=== INTEGRITY GATE REPORT ===`);
    console.log(`Math Check: Total (${total}) == Valid/Scored (${scoredCount}) + Quarantined/Scraped (${quarantinedCount}) -> ${validMath}`);
    console.log(`Obsidian Export Status: ${exportStatus ? 'SUCCESS' : 'FAILED'} (path: /Desktop/ANTIGRAVITY/SWARM AI/)`);
    console.log(`=============================`);
    
  });
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
