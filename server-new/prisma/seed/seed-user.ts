import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ROLE_ADMIN } from './seed-roles';
import 'dotenv/config';

export const seedUser = async (prisma: PrismaClient): Promise<void> => {
  const userName = process.env.SEED_ADMIN_USERNAME;
  const password = process.env.SEED_ADMIN_PASSWORD;

  console.log('Сид: администратор');

  // Переменные не заданы — пользователя не создаём
  if (!(userName && password)) {
    console.log('Логин или пароль администратора не заданы, пропускаю');
    return;
  }

  const user = await prisma.users.findUnique({ where: { userName } });

  if (user) {
    console.log(`Пользователь ${userName} уже существует, пропускаю`);
    return;
  }

  await prisma.users.create({
    data: {
      userName,
      password: await bcrypt.hash(password, 10),
      roleId: ROLE_ADMIN,
    },
  });

  console.log(`Пользователь ${userName} создан`);
};
