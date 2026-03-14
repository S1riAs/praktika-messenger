/**
 * Контейнер для отображения тост-уведомлений
 */
export default function ToastContainer({ toasts, onClose }) {
  return (
    <div className="pointer-events-none fixed inset-0 flex items-start justify-end px-4 py-6 sm:p-6 z-50">
      <div className="flex w-full flex-col items-end space-y-3 max-w-sm">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={() => onClose(toast.id)} />
        ))}
      </div>
    </div>
  );
}

/**
 * Один тост
 */
function Toast({ toast, onClose }) {
  // Автоматическое скрытие через 5 секунд
  if (!toast._timeoutSet) {
    // Простая защита от многократной установки таймера
    // eslint-disable-next-line no-param-reassign
    toast._timeoutSet = true;
    setTimeout(onClose, 5000);
  }

  return (
    <div className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-xl bg-surface shadow-lg border border-surface-lighter animate-slide-up">
      <div className="p-4 flex items-start gap-3">
        <div className="mt-0.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-9.743-4.597"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 17a3 3 0 006 0M3 3l18 18"
              />
            </svg>
          </span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-white mb-1">{toast.title}</p>
          {toast.message && <p className="text-sm text-gray-400">{toast.message}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-2 inline-flex text-gray-500 hover:text-gray-300 focus:outline-none"
        >
          <span className="sr-only">Закрыть</span>
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

