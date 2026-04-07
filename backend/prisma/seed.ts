import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create singleton settings
  const settings = await prisma.settings.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      claudeKey: process.env.ANTHROPIC_API_KEY || '',
      minScore: 7,
      industries: ['Real Estate', 'Construction', 'IT', 'Digital Agency'],
      platforms: ['Threads', 'LinkedIn'],
      autoScore: true,
      telegramAlerts: true,
      emailAlerts: true,
    },
  });

  console.log('✅ Settings initialized:', settings);

  // 2. Create some initial activity
  await prisma.activity.create({
    data: {
      type: 'status_changed',
      message: 'Система SWARM AI запущена та готова до роботи',
      metadata: { version: '1.1.0', mode: 'MVP' },
    },
  });

  console.log('✨ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
