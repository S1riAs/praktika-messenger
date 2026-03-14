/**
 * Unit тесты для бизнес-логики диалогов
 */

// Валидация контента сообщения
function validateMessageContent(content) {
  if (!content || typeof content !== 'string') return 'Текст сообщения обязателен';
  const trimmed = content.trim();
  if (trimmed.length === 0) return 'Сообщение не может быть пустым';
  if (trimmed.length > 4096) return 'Сообщение слишком длинное';
  return null;
}

describe('Валидация сообщений', () => {
  test('пустая строка должна возвращать ошибку', () => {
    expect(validateMessageContent('')).not.toBeNull();
    expect(validateMessageContent('   ')).not.toBeNull();
  });

  test('валидное сообщение должно пройти', () => {
    expect(validateMessageContent('Привет!')).toBeNull();
    expect(validateMessageContent('  Текст  ')).toBeNull();
  });

  test('null/undefined должны возвращать ошибку', () => {
    expect(validateMessageContent(null)).not.toBeNull();
    expect(validateMessageContent(undefined)).not.toBeNull();
  });

  test('слишком длинное сообщение должно возвращать ошибку', () => {
    const long = 'a'.repeat(4097);
    expect(validateMessageContent(long)).not.toBeNull();
  });
});
