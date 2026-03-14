/**
 * Главная страница чата - список диалогов и активный чат
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { connectSocket, disconnectSocket, joinDialog, leaveDialog, getSocket } from '../lib/socket';
import DialogList from '../components/DialogList';
import ChatArea from '../components/ChatArea';
import NewDialogModal from '../components/NewDialogModal';

export default function Chat() {
  const { user, token, logout } = useAuth();
  const { showToast } = useToast();
  const [dialogs, setDialogs] = useState([]);
  const [selectedDialog, setSelectedDialog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  // Загрузка диалогов
  useEffect(() => {
    api
      .get('/dialogs')
      .then((res) => setDialogs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // WebSocket подключение
  useEffect(() => {
    if (!token) return;
    const s = connectSocket(token);

    s.on('user:online', ({ userId }) => {
      setOnlineUsers((prev) => new Set(prev).add(userId));
    });
    s.on('user:offline', ({ userId }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    return () => disconnectSocket();
  }, [token]);

  // Глобальная подписка на новые сообщения (даже если чат не открыт)
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handler = (msg) => {
      // Уведомление, если сообщение не из активного чата
      if (!selectedDialog || selectedDialog.id !== msg.dialogId) {
        showToast({
          title: msg.senderId === user?.id ? 'Сообщение отправлено' : msg.senderUsername || 'Новое сообщение',
          message: msg.content.length > 60 ? `${msg.content.slice(0, 57)}…` : msg.content,
        });
      }

      // Обновляем список диалогов (последнее сообщение / сортировка по времени)
      setDialogs((prev) => {
        const existing = prev.find((d) => d.id === msg.dialogId);
        if (!existing) {
          // Если диалог не известен (новый), просто перезагружаем список
          api.get('/dialogs').then((res) => setDialogs(res.data));
          return prev;
        }
        return prev.map((d) =>
          d.id === msg.dialogId
            ? {
                ...d,
                lastMessage: msg,
                updatedAt: msg.createdAt,
              }
            : d
        );
      });

      // Если открыт именно этот диалог — добавляем сообщение в него
      setSelectedDialog((current) => {
        if (!current || current.id !== msg.dialogId) return current;
        return {
          ...current,
          messages: [...(current.messages || []), msg],
        };
      });
    };

    socket.on('message', handler);
    return () => socket.off('message', handler);
  }, [selectedDialog, showToast, user]);

  // Подписка на выбранный диалог для получения сообщений
  useEffect(() => {
    if (!selectedDialog) return;
    joinDialog(selectedDialog.id);
    return () => leaveDialog(selectedDialog.id);
  }, [selectedDialog?.id]);

  const handleNewMessage = (msg) => {
    setDialogs((prev) =>
      prev.map((d) => {
        if (d.id !== msg.dialogId) return d;
        return {
          ...d,
          lastMessage: msg,
          updatedAt: msg.createdAt,
        };
      })
    );
    if (selectedDialog?.id === msg.dialogId) {
      setSelectedDialog((d) => (d ? { ...d, messages: [...(d.messages || []), msg] } : d));
    }
  };

  const handleSendMessage = (content) => {
    if (!selectedDialog) return;
    return api.post(`/dialogs/${selectedDialog.id}/messages`, { content }).then((res) => res.data);
  };

  const handleCreateDialog = (companion) => {
    return api.post('/dialogs', { userId: companion.id }).then((res) => {
      const dialog = res.data;
      setDialogs((prev) => {
        const exists = prev.some((d) => d.id === dialog.id);
        if (exists) return prev;
        return [dialog, ...prev];
      });
      setSelectedDialog({ ...dialog, messages: [] });
      setShowNewDialog(false);
    });
  };

  const loadMessages = (dialogId) => {
    return api.get(`/dialogs/${dialogId}/messages`).then((res) => res.data);
  };

  const refreshDialogs = () => {
    api.get('/dialogs').then((res) => setDialogs(res.data));
  };

  return (
    <div className="flex h-screen bg-surface-dark overflow-hidden">
      {/* Сайдбар с диалогами */}
      <aside className="w-full md:w-80 flex flex-col border-r border-surface-lighter bg-surface shrink-0">
        <header className="p-4 border-b border-surface-lighter flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={user?.username} size="sm" />
            <div>
              <p className="font-medium text-white">{user?.username}</p>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400" /> онлайн
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowNewDialog(true)}
              className="p-2 rounded-lg bg-transparent text-gray-400 hover:text-white hover:bg-surface-lighter/80 transition-colors"
              title="Новый диалог"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-lg bg-transparent text-gray-400 hover:text-red-400 hover:bg-surface-lighter/80 transition-colors"
              title="Выйти"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </header>

        <DialogList
          dialogs={dialogs}
          currentUserId={user?.id}
          selectedId={selectedDialog?.id}
          onSelect={(d) => {
            setSelectedDialog(null);
            loadMessages(d.id).then((messages) => {
              setSelectedDialog({ ...d, messages });
            });
          }}
          loading={loading}
          onlineUsers={onlineUsers}
        />
      </aside>

      {/* Область чата */}
      <main className="flex-1 flex flex-col min-w-0">
        {selectedDialog ? (
          <ChatArea
            dialog={selectedDialog}
            currentUser={user}
            onSendMessage={handleSendMessage}
            onNewMessage={handleNewMessage}
            loadMessages={loadMessages}
            onlineUsers={onlineUsers}
          />
        ) : (
          <EmptyChatState onNewChat={() => setShowNewDialog(true)} />
        )}
      </main>

      {showNewDialog && (
        <NewDialogModal
          onClose={() => setShowNewDialog(false)}
          onCreate={handleCreateDialog}
          currentUserId={user?.id}
        />
      )}
    </div>
  );
}

/** Пустое состояние - нет выбранного чата */
function EmptyChatState({ onNewChat }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-24 h-24 rounded-full bg-surface-light flex items-center justify-center mb-6">
        <svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-white mb-2">Выберите диалог</h2>
      <p className="text-gray-400 mb-6 max-w-sm">
        Выберите существующий чат из списка слева или начните новый разговор
      </p>
      <button
        onClick={onNewChat}
        className="px-6 py-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium transition-colors shadow-sm hover:shadow-md"
      >
        Новый диалог
      </button>
    </div>
  );
}

/** Аватар с инициалами */
export function Avatar({ name, size = 'md', isOnline }) {
  const initials = (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const colors = ['bg-brand-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500'];
  const hash = (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const color = colors[hash % colors.length];

  const sizeClass = size === 'sm' ? 'w-10 h-10 text-sm' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-12 h-12';

  return (
    <div className="relative">
      <div
        className={`${sizeClass} ${color} rounded-full flex items-center justify-center text-white font-medium shrink-0`}
      >
        {initials}
      </div>
      {isOnline && (
        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-surface" />
      )}
    </div>
  );
}
