/**
 * Сид базы данных - создаёт тестовых пользователей
 * Запуск: npx prisma db seed
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12);
  const userPassword = await bcrypt.hash('user123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@imsitchat.local' },
    update: {},
    create: {
      email: 'admin@imsitchat.local',
      passwordHash: hashedPassword,
      username: 'Администратор',
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user1@imsitchat.local' },
    update: {},
    create: {
      email: 'user1@imsitchat.local',
      passwordHash: userPassword,
      username: 'Алиса',
      role: 'USER',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user2@imsitchat.local' },
    update: {},
    create: {
      email: 'user2@imsitchat.local',
      passwordHash: userPassword,
      username: 'Боб',
      role: 'USER',
    },
  });

  console.log('Seed выполнен успешно');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
