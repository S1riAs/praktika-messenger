/**
 * Область чата - сообщения и поле ввода
 */
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../pages/Chat';

export default function ChatArea({
  dialog,
  currentUser,
  onSendMessage,
  onlineUsers,
}) {
  const messagesEndRef = useRef(null);
  const messages = dialog.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const companion = dialog.companion;
  const isCompanionOnline = companion?.id && (onlineUsers.has(companion.id) || companion?.isOnline);

  return (
    <div className="flex flex-col h-full">
      {/* Шапка чата */}
      <header className="p-4 border-b border-surface-lighter flex items-center gap-3 shrink-0">
        <Avatar name={companion?.username} size="md" isOnline={isCompanionOnline} />
        <div>
          <p className="font-medium text-white">{companion?.username || 'Чат'}</p>
          <p className="text-xs text-gray-500">
            {isCompanionOnline ? (
              <span className="text-green-400">в сети</span>
            ) : (
              'не в сети'
            )}
          </p>
        </div>
      </header>

      {/* Сообщения */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <EmptyMessages />
        ) : (
          <MessageList messages={messages} currentUserId={currentUser?.id} />
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Поле ввода */}
      <MessageInput onSend={onSendMessage} />
    </div>
  );
}

/** Пустое состояние - нет сообщений */
function EmptyMessages() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-light flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
      <p className="text-gray-500">Нет сообщений</p>
      <p className="text-gray-600 text-sm mt-1">Напишите первое сообщение</p>
    </div>
  );
}

/** Форматирование даты для группировки */
function formatDate(iso) {
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Сегодня';
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Форматирование времени */
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function MessageList({ messages, currentUserId }) {
  let lastDate = '';

  return (
    <>
      {messages.map((msg) => {
        const showDate = formatDate(msg.createdAt) !== lastDate;
        if (showDate) lastDate = formatDate(msg.createdAt);
        const isOwn = msg.senderId === currentUserId;

        return (
          <div key={msg.id} className="animate-message">
            {showDate && (
              <div className="flex justify-center my-4">
                <span className="text-xs text-gray-500 bg-surface-light px-3 py-1 rounded-full">
                  {lastDate}
                </span>
              </div>
            )}
            <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                  isOwn
                    ? 'bg-brand-500 text-white rounded-br-md'
                    : 'bg-surface-light text-gray-100 rounded-bl-md'
                }`}
              >
                {!isOwn && (
                  <p className="text-xs text-brand-400 mb-0.5">{msg.senderUsername}</p>
                )}
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-brand-200' : 'text-gray-500'}`}>
                  {formatTime(msg.createdAt)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

function MessageInput({ onSend }) {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed).then(() => setText('')).catch(console.error);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 border-t border-surface-lighter"
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Сообщение..."
          className="flex-1 px-4 py-3 rounded-xl bg-surface border border-surface-lighter text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          maxLength={4096}
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Отправить
        </button>
      </div>
    </form>
  );
}
