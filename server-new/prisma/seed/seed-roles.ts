import { PrismaClient } from '@prisma/client';

export const ROLE_ADMIN = 1;
export const ROLE_EDITOR = 2;

// id должны совпадать с клиентом (client/src/logic/constants/roles.ts) и roles.guard.ts
const ROLES = [
  { id: ROLE_ADMIN, name: 'admin', description: 'Администратор' },
  { id: ROLE_EDITOR, name: 'editor', description: 'Редактор' },
];

export const seedRoles = async (prisma: PrismaClient): Promise<void> => {
  console.log('Сид: роли');
  // skipDuplicates пропускает роли, которые уже есть в базе
  const { count } = await prisma.roles.createMany({
    data: ROLES,
    skipDuplicates: true,
  });

  console.log(
    count ? `Добавлено ролей: ${count}` : 'Роли уже есть, пропускаю.',
  );
};
