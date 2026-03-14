/**
 * Модальное окно создания нового диалога
 */
import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Avatar } from '../pages/Chat';

export default function NewDialogModal({ onClose, onCreate, currentUserId }) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(null);

  useEffect(() => {
    if (!query || query.length < 2) {
      setUsers([]);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get(`/users/search?q=${encodeURIComponent(query)}`)
        .then((res) => setUsers(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (user) => {
    setCreating(user.id);
    onCreate(user)
      .catch(console.error)
      .finally(() => setCreating(null));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-surface-light rounded-2xl shadow-2xl border border-surface-lighter animate-slide-up">
        <div className="p-4 border-b border-surface-lighter flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Новый диалог</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-surface-lighter text-gray-400 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по имени или email..."
            className="w-full px-4 py-3 rounded-lg bg-surface border border-surface-lighter text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 mb-4"
            autoFocus
          />

          <div className="max-h-64 overflow-y-auto">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-2">
                    <div className="w-10 h-10 rounded-full skeleton bg-surface" />
                    <div className="flex-1">
                      <div className="h-4 w-32 skeleton bg-surface rounded mb-1" />
                      <div className="h-3 w-24 skeleton bg-surface rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : users.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">
                {query.length < 2 ? 'Введите минимум 2 символа' : 'Пользователи не найдены'}
              </p>
            ) : (
              <div className="space-y-1">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => handleSelect(u)}
                    disabled={creating === u.id}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-surface-lighter transition disabled:opacity-50"
                  >
                    <Avatar name={u.username} size="sm" isOnline={u.isOnline} />
                    <div className="text-left flex-1">
                      <p className="font-medium text-white">{u.username}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    {creating === u.id && (
                      <div className="animate-spin w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
