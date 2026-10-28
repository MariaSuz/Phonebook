FROM node:22-bookworm-slim

# openssl нужен Prisma
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

EXPOSE 5000

# Таблицы по schema.prisma → роли и администратор → запуск сервера
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/prisma/seed/seet.js && node dist/src/main"]