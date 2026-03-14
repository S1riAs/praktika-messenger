# iMSITChat Backend - Production Dockerfile
FROM node:20-slim

# Prisma требует OpenSSL — устанавливаем явно
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Копируем файлы зависимостей
COPY package*.json ./
COPY prisma ./prisma/

# Устанавливаем зависимости
RUN npm install --omit=dev

# Генерируем Prisma Client
RUN npx prisma generate

# Копируем исходный код
COPY . .

# Миграции выполняются при старте контейнера
EXPOSE 3001

CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
