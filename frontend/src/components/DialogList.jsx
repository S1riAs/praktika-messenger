/**
 * Список диалогов в сайдбаре
 */
import { Avatar } from '../pages/Chat';

export default function DialogList({
  dialogs,
  currentUserId,
  selectedId,
  onSelect,
  loading,
  onlineUsers,
}) {
  if (loading) {
    return <DialogListSkeleton />;
  }

  if (dialogs.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-surface-lighter flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <p className="text-gray-400 text-sm">Пока нет диалогов</p>
        <p className="text-gray-500 text-xs mt-1">Нажмите + чтобы начать общение</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {dialogs.map((dialog) => {
        const companion = dialog.companion;
        const name = companion?.username || 'Неизвестный';
        const isOnline = companion?.id && (onlineUsers.has(companion.id) || companion?.isOnline);
        const isSelected = selectedId === dialog.id;

        return (
          <button
            key={dialog.id}
            onClick={() => onSelect(dialog)}
            className={`w-full flex items-center gap-3 p-4 text-left transition animate-fade-in ${
              isSelected ? 'bg-surface-lighter' : 'hover:bg-surface-lighter/50'
            }`}
          >
            <Avatar name={name} size="md" isOnline={isOnline} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-white truncate">{name}</p>
              {dialog.lastMessage && (
                <p className="text-sm text-gray-500 truncate">
                  {dialog.lastMessage.senderId === currentUserId ? 'Вы: ' : ''}
                  {dialog.lastMessage.content}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

/** Skeleton загрузки списка диалогов */
function DialogListSkeleton() {
  return (
    <div className="flex-1 p-4 space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full skeleton bg-surface-lighter" />
          <div className="flex-1">
            <div className="h-4 w-24 skeleton bg-surface-lighter rounded mb-2" />
            <div className="h-3 w-32 skeleton bg-surface-lighter rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
