/**
 * Unit тесты для аутентификации
 */
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

describe('Auth Utilities', () => {
  describe('bcrypt хеширование', () => {
    test('пароль должен хешироваться корректно', async () => {
      const password = 'testPassword123';
      const hash = await bcrypt.hash(password, 12);
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
    });

    test('bcrypt.compare должен возвращать true для правильного пароля', async () => {
      const password = 'secret123';
      const hash = await bcrypt.hash(password, 12);
      const result = await bcrypt.compare(password, hash);
      expect(result).toBe(true);
    });

    test('bcrypt.compare должен возвращать false для неверного пароля', async () => {
      const hash = await bcrypt.hash('correct', 12);
      const result = await bcrypt.compare('wrong', hash);
      expect(result).toBe(false);
    });
  });

  describe('JWT', () => {
    const secret = 'test-secret';

    test('JWT должен создаваться и верифицироваться', () => {
      const payload = { userId: 'user-123' };
      const token = jwt.sign(payload, secret, { expiresIn: '1h' });
      const decoded = jwt.verify(token, secret);
      expect(decoded.userId).toBe('user-123');
    });

    test('JWT с неверным секретом должен выбрасывать ошибку', () => {
      const token = jwt.sign({ userId: 'x' }, secret);
      expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
    });
  });
});
