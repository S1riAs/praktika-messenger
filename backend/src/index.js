/**
 * iMSITChat Backend - Точка входа
 * Запускает Express сервер и WebSocket
 */
require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initSocket } = require('./socket');

const PORT = process.env.PORT || 3001;

const server = http.createServer(app);

// Инициализация WebSocket (передаём server, app для set('io'))
initSocket(server, app);

server.listen(PORT, () => {
  console.log(`iMSITChat API запущен на порту ${PORT}`);
});
