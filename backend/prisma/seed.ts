import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@dailyledger.app' },
    update: {},
    create: {
      email: 'demo@dailyledger.app',
      password,
      fullName: 'Demo User',
      settings: { create: {} },
    },
  });

  await prisma.task.createMany({
    data: [
      { userId: user.id, title: 'Review Q3 report', priority: 'HIGH', status: 'TODO' },
      { userId: user.id, title: 'Morning workout', priority: 'MEDIUM', status: 'DONE' },
      { userId: user.id, title: 'Plan weekend trip', priority: 'LOW', status: 'TODO' },
    ],
  });

  await prisma.goal.create({
    data: {
      userId: user.id,
      title: 'Belajar TypeScript mendalam',
      description: 'Menguasai generics, decorators, dan design patterns',
      progress: 35,
    },
  });

  console.log('Seed selesai. Login dengan demo@dailyledger.app / Password123!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
