/**
 * Express приложение - настройка middleware и маршрутов
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRouter = require('./routes/auth');
const usersRouter = require('./routes/users');
const dialogsRouter = require('./routes/dialogs');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Безопасность: заголовки HTTP
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS - разрешаем только наш фронтенд
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
};
app.use(cors(corsOptions));

// Rate limiting - защита от DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // макс 100 запросов с IP
  message: { error: 'Слишком много запросов, попробуйте позже' },
});
app.use('/api/', limiter);

// Более строгий лимит для auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Слишком много попыток входа' },
});

app.use(express.json());

// Маршруты
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authLimiter, authRouter);
app.use('/api/users', usersRouter);
app.use('/api/dialogs', dialogsRouter);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Глобальный обработчик ошибок
app.use(errorHandler);

module.exports = app;
