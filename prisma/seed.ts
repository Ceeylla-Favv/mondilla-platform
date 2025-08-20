import { PrismaClient, Role, ProjectStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.application.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const pwd = await bcrypt.hash('password', 10);

  const admin = await prisma.user.create({
    data: { name: 'Admin', email: 'admin@example.com', passwordHash: pwd, role: Role.ADMIN },
  });

  const client = await prisma.user.create({
    data: { name: 'Client', email: 'client@example.com', passwordHash: pwd, role: Role.CLIENT },
  });

  const freelancer = await prisma.user.create({
    data: { name: 'Freelancer', email: 'freelancer@example.com', passwordHash: pwd, role: Role.FREELANCER },
  });

  await prisma.project.create({
    data: {
      clientId: client.id,
      title: 'Landing page redesign',
      description: 'Make an awesome responsive landing page',
      budgetMin: 300,
      budgetMax: 800,
      status: ProjectStatus.OPEN,
    },
  });

  console.log({ admin, client, freelancer });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
