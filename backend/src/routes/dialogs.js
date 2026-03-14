/**
 * Маршруты диалогов и сообщений
 */
const express = require('express');
const dialogsController = require('../controllers/dialogsController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Все маршруты требуют авторизации
router.use(authenticate);

// Список диалогов текущего пользователя
router.get('/', dialogsController.getDialogs);

// Создать или получить диалог с пользователем
router.post('/', dialogsController.createDialog);

// Получить сообщения диалога
router.get('/:id/messages', dialogsController.getMessages);

// Отправить сообщение
router.post('/:id/messages', dialogsController.sendMessage);

module.exports = router;
