# GitHub Projects CRM

Система управления публичными проектами GitHub с аутентификацией пользователей.

## Технологический стек

- **Backend**: NestJS + Fastify
- **Database**: PostgreSQL + TypeORM
- **Queue**: RabbitMQ
- **Authentication**: JWT + Argon2
- **Patterns**: Strategy Pattern для аутентификации

## Возможности

- Регистрация и авторизация пользователей (JWT)
- Добавление GitHub репозиториев по пути (owner/repo)
- Автоматическое получение данных из GitHub API в фоновом режиме
- Отображение информации о проектах (звезды, форки, issues, дата создания)
- CRUD операции для проектов
- Обновление данных проекта

## Структура проекта

```
src/
├── modules/               # Бизнес-модули
│   ├── auth/             # Аутентификация (Strategy Pattern)
│   │   ├── strategies/   # JWT Strategy
│   │   ├── guards/       # Auth Guards
│   │   └── dto/          # DTOs
│   ├── projects/         # Управление проектами
│   │   ├── dto/          # DTOs
│   │   └── controllers/  
│   └── users/            # Пользователи
├── shared/               # Общие компоненты
│   ├── db/              
│   │   └── entities/     # TypeORM сущности
│   ├── external-api/    
│   │   └── github/       # GitHub API интеграция
│   ├── queue/            # RabbitMQ сервисы
│   └── jobs/             # Background jobs
└── main.ts               # Приложение (HTTP API + Queue Consumer)
```

## API Endpoints

Все эндпоинты имеют префикс `/api`. Полная документация API доступна в Swagger UI: `http://localhost:3000/api/docs`

### Аутентификация
- `POST /api/auth/register` - Регистрация нового пользователя
- `POST /api/auth/login` - Авторизация пользователя

### Проекты (требуется Bearer Token авторизация)
- `GET /api/projects` - Получить все проекты пользователя
- `POST /api/projects` - Добавить новый GitHub проект
- `GET /api/projects/:id` - Получить проект по ID
- `PUT /api/projects/:id/refresh` - Обновить данные проекта из GitHub
- `DELETE /api/projects/:id` - Удалить проект

## Swagger API Documentation

После запуска приложения документация API доступна по адресу:
**http://localhost:3000/api/docs**

Swagger UI предоставляет:
- 📖 **Интерактивную документацию** всех эндпоинтов
- 🔧 **Тестирование API** прямо в браузере
- 📋 **Схемы запросов и ответов** с примерами
- 🔐 **JWT авторизацию** через кнопку "Authorize"

## Быстрый запуск

### С Docker

1. Клонируйте репозиторий
2. Скопируйте `.env.example` в `.env` и настройте переменные
3. Запустите:

```bash
docker-compose up -d
```

Приложение будет доступно на `http://localhost:3000`

### Локальная разработка

1. Установите зависимости:
```bash
npm install
```

2. Настройте базу данных PostgreSQL и RabbitMQ

3. Скопируйте `.env.example` в `.env` и настройте переменные

4. Запустите приложение:
```bash
# Приложение (HTTP API + Queue Consumer в одном процессе)
npm run start:dev
```

## Переменные окружения

```env
NODE_ENV=development

# App
PORT=3000
HOST=0.0.0.0

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=github_crm

# RabbitMQ
RABBITMQ_URL=amqp://user:password@localhost:5672
RABBITMQ_QUEUE=github_tasks

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# GitHub API
GITHUB_API_URL=https://api.github.com
GITHUB_API_TOKEN=optional-github-token-for-higher-rate-limits

# Security (Argon2 password hashing)
ARGON2_MEMORY_COST=65536
ARGON2_TIME_COST=3
ARGON2_PARALLELISM=1
```

## Использование

### 1. Регистрация пользователя

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### 2. Авторизация

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

### 3. Добавление проекта

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"repoPath": "facebook/react"}'
```

### 4. Получение списка проектов

```bash
curl -X GET http://localhost:3000/api/projects \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. Обновление данных проекта

```bash
curl -X PUT http://localhost:3000/api/projects/PROJECT_ID/refresh \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Архитектура

### Strategy Pattern для аутентификации

Система использует Strategy Pattern для различных способов аутентификации:

```typescript
interface AuthStrategy {
  register(email: string, password: string): Promise<User>;
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  validateUser(email: string, password: string): Promise<User | null>;
}
```

### Background Jobs

Получение данных из GitHub API происходит асинхронно через RabbitMQ:

1. При добавлении проекта создается задача в очереди
2. То же приложение обрабатывает задачу в фоне
3. Данные обновляются в базе данных со статусами

## Безопасность

- Пароли хешируются с помощью Argon2
- JWT токены для авторизации
- Валидация данных с помощью class-validator
- CORS включен для frontend интеграции

## Статусы проектов

Каждый проект имеет один из статусов:
- `pending` - Ожидает загрузки данных
- `fetching` - Данные загружаются из GitHub
- `success` - Данные успешно загружены
- `failed` - Ошибка при загрузке данных

## Мониторинг

- RabbitMQ Management доступен на `http://localhost:15672` (user/password)
- Логи приложения отображают обработку задач очереди
- Статусы проектов показывают состояние синхронизации