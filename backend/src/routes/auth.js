/**
 * Маршруты аутентификации - регистрация и вход
 */
const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Регистрация
router.post('/register', authController.register);

// Вход
router.post('/login', authController.login);

// Текущий пользователь (защищённый)
router.get('/me', authenticate, authController.me);

module.exports = router;
