/**
 * WebSocket клиент (Socket.io)
 * Подключение к диалогам для получения сообщений в реальном времени
 */
import { io } from 'socket.io-client';

let socket = null;

/**
 * Подключение к WebSocket
 * @param {string} token - JWT токен
 * @returns {import('socket.io-client').Socket}
 */
export function connectSocket(token) {
  if (socket?.connected) return socket;
  const url = import.meta.env.DEV ? 'http://localhost:3001' : window.location.origin;
  socket = io(url, {
    auth: { token },
    transports: ['websocket', 'polling'],
  });
  return socket;
}

/**
 * Отключение
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Подписаться на диалог
 */
export function joinDialog(dialogId) {
  if (socket?.connected) {
    socket.emit('dialog:join', dialogId);
  }
}

/**
 * Отписаться от диалога
 */
export function leaveDialog(dialogId) {
  if (socket?.connected) {
    socket.emit('dialog:leave', dialogId);
  }
}

export function getSocket() {
  return socket;
}
