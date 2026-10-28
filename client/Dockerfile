# Первый этап: сборка приложения
FROM node:22-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG VITE_COMPANY_NAME
ARG VITE_COMPANY_SUBTITLE
ENV VITE_COMPANY_NAME=$VITE_COMPANY_NAME \
VITE_COMPANY_SUBTITLE=$VITE_COMPANY_SUBTITLE
RUN npm run build

# --- Этап раздачи (Production) ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build-stage /app/dist /usr/share/nginx/html
EXPOSE 80
