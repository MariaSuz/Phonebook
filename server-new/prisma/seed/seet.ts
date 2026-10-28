import { PrismaClient } from '@prisma/client';
import { seedRoles } from './seed-roles';
import { seedUser } from './seed-user';

const main = async (): Promise<void> => {
  const prisma = new PrismaClient();

  try {
    await seedRoles(prisma);
    await seedUser(prisma);
  } catch (error) {
    console.error(error);
    // ненулевой код выхода, чтобы контейнер не запускал сервер после неудачного сида
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

void main();
