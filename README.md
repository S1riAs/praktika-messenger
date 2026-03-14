# iMSITChat — Веб-мессенджер

Современный веб-мессенджер с личными диалогами (1-на-1), реализованный по клиент-серверной архитектуре.

## Технологический стек

| Компонент | Технология |
|-----------|------------|
| Frontend | React 18, Vite, TailwindCSS |
| Backend | Node.js, Express |
| База данных | PostgreSQL 16 |
| Real-time | WebSocket (Socket.io) |
| ORM | Prisma |
| Аутентификация | JWT + bcrypt |

## Структура проекта

```
imsitchat/
├── backend/           # Express API + WebSocket
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── ...
│   ├── prisma/
│   └── tests/
├── frontend/          # React SPA
│   └── src/
├── docker-compose.yml
└── ERD.md             # ER-диаграмма
```

## Быстрый запуск (Docker)

**Одна команда для запуска всего проекта:**

```bash
cd imsitchat
docker-compose up --build
```

Приложение будет доступно:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **PostgreSQL:** localhost:5432

Время запуска: ~2-5 минут (первый раз с сборкой образов).

## Запуск без Docker (для разработки)

### Требования
- Node.js 18+
- PostgreSQL 14+

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Тестирование

```bash
cd backend
npm test
```

- 5+ unit тестов
- 2+ интеграционных теста

## API Endpoints

| Метод | Путь | Описание |
|-------|------|----------|
| POST | /api/auth/register | Регистрация |
| POST | /api/auth/login | Авторизация |
| GET | /api/users/me | Текущий пользователь |
| GET | /api/dialogs | Список диалогов |
| POST | /api/dialogs | Создать диалог |
| GET | /api/dialogs/:id/messages | Сообщения диалога |
| POST | /api/dialogs/:id/messages | Отправить сообщение |

## Роли
- **user** — обычный пользователь
- **admin** — администратор

## Безопасность
- Хеширование паролей (bcrypt)
- JWT аутентификация
- Защита от SQL-инъекций (Prisma)
- Защита от XSS (React escape)
- CORS настройка
- Rate limiting
