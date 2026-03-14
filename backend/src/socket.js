/**
 * WebSocket сервер (Socket.io)
 * Реальное время: новые сообщения, статус онлайн
 */
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Инициализация Socket.io
 * @param {http.Server} server - HTTP сервер
 * @param {express.Application} app - Express приложение (для app.set('io'))
 */
function initSocket(server, app) {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const io = new Server(server, {
    cors: { origin: frontendUrl, credentials: true },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Требуется авторизация'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, username: true },
      });
      if (!user) return next(new Error('Пользователь не найден'));
      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (err) {
      next(new Error('Неверный токен'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;

    // Обновляем статус онлайн
    await prisma.user.update({
      where: { id: userId },
      data: { isOnline: true, lastSeenAt: new Date() },
    });

    socket.broadcast.emit('user:online', { userId });

    // Подписка на диалог
    socket.on('dialog:join', (dialogId) => {
      socket.join(`dialog:${dialogId}`);
    });

    socket.on('dialog:leave', (dialogId) => {
      socket.leave(`dialog:${dialogId}`);
    });

    socket.on('disconnect', async () => {
      await prisma.user.update({
        where: { id: userId },
        data: { isOnline: false, lastSeenAt: new Date() },
      });
      socket.broadcast.emit('user:offline', { userId });
    });
  });

  // Сохраняем io в app для использования в контроллерах
  app.set('io', io);
}

// Экспорт функции инициализации сокетов
module.exports = { initSocket };
