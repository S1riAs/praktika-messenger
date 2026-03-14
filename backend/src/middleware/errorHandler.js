/**
 * Глобальный обработчик ошибок API
 * Единый формат ответов об ошибках
 */
function errorHandler(err, req, res, next) {
  console.error('API Error:', err.message);

  // Prisma ошибки
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Запись уже существует' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Запись не найдена' });
  }

  const status = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Внутренняя ошибка сервера' : err.message;

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
