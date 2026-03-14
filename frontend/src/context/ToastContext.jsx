/**
 * Контекст уведомлений (тосты) для iMSITChat
 * Показывает аккуратные уведомления в правом верхнем углу
 */
import { createContext, useContext, useState, useCallback } from 'react';
import ToastContainer from '../components/ToastContainer';

const ToastContext = createContext(null);

/**
 * Провайдер уведомлений
 * Оборачивает приложение и рендерит ToastContainer
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  /**
   * Показать тост
   * @param {{title: string, message?: string}} toast - данные уведомления
   */
  const showToast = useCallback((toast) => {
    setToasts((prev) => {
      const id = Date.now() + Math.random();
      return [...prev, { id, ...toast }];
    });
  }, []);

  /**
   * Закрыть тост по id
   * @param {number} id - идентификатор тоста
   */
  const hideToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} onClose={hideToast} />
    </ToastContext.Provider>
  );
}

/**
 * Хук для использования уведомлений в компонентах
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast должен использоваться внутри ToastProvider');
  }
  return ctx;
}

