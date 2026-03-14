/**
 * Интеграционные тесты API
 * Требуют запущенную БД: docker-compose up -d postgres
 */
const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = require('../../src/app');
const prisma = new PrismaClient();

let testUser;
let testToken;
let dbAvailable = false;

beforeAll(async () => {
  try {
    await prisma.$connect();
    dbAvailable = true;
  } catch {
    dbAvailable = false;
    return;
  }
  const hash = await bcrypt.hash('testpass123', 12);
  testUser = await prisma.user.upsert({
    where: { email: 'integration-test@test.local' },
    update: { passwordHash: hash },
    create: {
      email: 'integration-test@test.local',
      passwordHash: hash,
      username: 'Integration Test User',
      role: 'USER',
    },
  });
  testToken = jwt.sign(
    { userId: testUser.id },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('API Health', () => {
  test('GET /health возвращает 200', async () => {
    if (!dbAvailable) return;
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('API Auth', () => {
  test('POST /api/auth/login с неверными данными возвращает 401', async () => {
    if (!dbAvailable) return;
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@test.local', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  test('POST /api/auth/register без полей возвращает 400', async () => {
    if (!dbAvailable) return;
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.status).toBe(400);
  });
});

describe('API Protected Routes', () => {
  test('GET /api/dialogs без токена возвращает 401', async () => {
    if (!dbAvailable) return;
    const res = await request(app).get('/api/dialogs');
    expect(res.status).toBe(401);
  });

  test('GET /api/dialogs с токеном возвращает 200', async () => {
    if (!dbAvailable) return;
    const res = await request(app)
      .get('/api/dialogs')
      .set('Authorization', `Bearer ${testToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
