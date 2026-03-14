/**
 * Контроллер пользователей
 * Поиск, текущий пользователь
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Поиск пользователей по имени/email (для создания диалога)
 * @param {Request} req - query: { q }
 */
async function search(req, res, next) {
  try {
    const { q } = req.query;
    const currentUserId = req.user.id;

    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    const users = await prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        OR: [
          { username: { contains: q.trim(), mode: 'insensitive' } },
          { email: { contains: q.trim(), mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        username: true,
        email: true,
        isOnline: true,
        lastSeenAt: true,
      },
      take: 20,
    });

    res.json(users);
  } catch (err) {
    next(err);
  }
}

/**
 * Текущий пользователь
 */
async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      isOnline: true,
      lastSeenAt: true,
    },
  });
  res.json(user);
}

module.exports = { search, me };
