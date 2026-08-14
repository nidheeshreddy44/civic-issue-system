import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Admin@12345', 12);

  await prisma.user.upsert({
    where: { email: 'admin@civic.local' },
    update: { password, role: Role.ADMIN },
    create: {
      username: 'admin',
      fullName: 'Civic Administrator',
      email: 'admin@civic.local',
      phone: '9999999999',
      password,
      role: Role.ADMIN
    }
  });

  console.log('Admin ready: admin@civic.local / Admin@12345');
}

main().finally(() => prisma.$disconnect());
