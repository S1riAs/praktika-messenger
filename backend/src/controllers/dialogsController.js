/**
 * Контроллер диалогов и сообщений
 * CRUD диалогов, отправка и получение сообщений
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Проверка доступа к диалогу
 */
async function checkDialogAccess(dialogId, userId) {
  const participant = await prisma.dialogParticipant.findFirst({
    where: { dialogId, userId },
  });
  if (!participant) {
    const err = new Error('Доступ к диалогу запрещён');
    err.statusCode = 403;
    throw err;
  }
}

/**
 * Список диалогов текущего пользователя
 */
async function getDialogs(req, res, next) {
  try {
    const userId = req.user.id;

    const dialogs = await prisma.dialog.findMany({
      where: {
        participants: { some: { userId } },
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, username: true, isOnline: true, lastSeenAt: true },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: { select: { id: true, username: true } },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = dialogs.map((d) => {
      const companion = d.participants.find((p) => p.userId !== userId)?.user;
      const lastMessage = d.messages[0];
      return {
        id: d.id,
        companion: companion || null,
        lastMessage: lastMessage
          ? {
              id: lastMessage.id,
              content: lastMessage.content,
              senderId: lastMessage.senderId,
              senderUsername: lastMessage.sender?.username,
              createdAt: lastMessage.createdAt,
            }
          : null,
        updatedAt: d.updatedAt,
      };
    });

    res.json(formatted);
  } catch (err) {
    next(err);
  }
}

/**
 * Создать диалог с пользователем или получить существующий
 * @param {Request} req - body: { userId }
 */
async function createDialog(req, res, next) {
  try {
    const currentUserId = req.user.id;
    const { userId: targetUserId } = req.body;

    if (!targetUserId) {
      return res.status(400).json({ error: 'Укажите userId собеседника' });
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({ error: 'Нельзя создать диалог с собой' });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    // Ищем существующий диалог (оба пользователя участники)
    const existing = await prisma.dialog.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: currentUserId } } },
          { participants: { some: { userId: targetUserId } } },
        ],
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, username: true, isOnline: true, lastSeenAt: true },
            },
          },
        },
      },
    });

    if (existing) {
      const count = await prisma.dialogParticipant.count({
        where: { dialogId: existing.id },
      });
      if (count === 2) {
        const lastMsg = await prisma.message.findFirst({
          where: { dialogId: existing.id },
          orderBy: { createdAt: 'desc' },
          include: { sender: { select: { username: true } } },
        });
        const formatted = formatDialog(existing, currentUserId);
        formatted.lastMessage = lastMsg
          ? {
              id: lastMsg.id,
              content: lastMsg.content,
              senderId: lastMsg.senderId,
              senderUsername: lastMsg.sender?.username,
              createdAt: lastMsg.createdAt,
            }
          : null;
        return res.json(formatted);
      }
    }

    const dialog = await prisma.dialog.create({
      data: {
        participants: {
          create: [
            { userId: currentUserId },
            { userId: targetUserId },
          ],
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: { id: true, username: true, isOnline: true, lastSeenAt: true },
            },
          },
        },
      },
    });

    res.status(201).json(formatDialog(dialog, currentUserId));
  } catch (err) {
    next(err);
  }
}

function formatDialog(dialog, currentUserId) {
  const companion = dialog.participants.find((p) => p.userId !== currentUserId)?.user;
  return {
    id: dialog.id,
    companion,
    lastMessage: null,
    updatedAt: dialog.updatedAt,
  };
}

/**
 * Получить сообщения диалога
 */
async function getMessages(req, res, next) {
  try {
    const { id: dialogId } = req.params;
    const userId = req.user.id;

    await checkDialogAccess(dialogId, userId);

    const messages = await prisma.message.findMany({
      where: { dialogId },
      include: {
        sender: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(
      messages.map((m) => ({
        id: m.id,
        content: m.content,
        senderId: m.senderId,
        senderUsername: m.sender.username,
        createdAt: m.createdAt,
      }))
    );
  } catch (err) {
    next(err);
  }
}

/**
 * Отправить сообщение
 * @param {Request} req - body: { content }
 */
async function sendMessage(req, res, next) {
  try {
    const { id: dialogId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({ error: 'Текст сообщения обязателен' });
    }

    const trimmed = content.trim();
    if (trimmed.length === 0) {
      return res.status(400).json({ error: 'Сообщение не может быть пустым' });
    }

    if (trimmed.length > 4096) {
      return res.status(400).json({ error: 'Сообщение слишком длинное' });
    }

    await checkDialogAccess(dialogId, userId);

    const message = await prisma.message.create({
      data: {
        dialogId,
        senderId: userId,
        content: trimmed,
      },
      include: {
        sender: { select: { id: true, username: true } },
      },
    });

    await prisma.dialog.update({
      where: { id: dialogId },
      data: { updatedAt: new Date() },
    });

    const io = req.app.get('io');
    if (io) {
      // Шлём событие всем подключённым сокетам.
      // Клиент сам отфильтрует по dialogId.
      io.emit('message', {
        id: message.id,
        dialogId,
        content: message.content,
        senderId: message.senderId,
        senderUsername: message.sender.username,
        createdAt: message.createdAt,
      });
    }

    res.status(201).json({
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      senderUsername: message.sender.username,
      createdAt: message.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDialogs,
  createDialog,
  getMessages,
  sendMessage,
};
