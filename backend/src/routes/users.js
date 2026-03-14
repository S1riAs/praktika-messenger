/**
 * Маршруты пользователей
 */
const express = require('express');
const usersController = require('../controllers/usersController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Все маршруты требуют авторизации
router.use(authenticate);

// Поиск пользователей для создания диалога
router.get('/search', usersController.search);

// Текущий пользователь
router.get('/me', usersController.me);

module.exports = router;
