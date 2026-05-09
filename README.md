# TurboScribe - Сервис транскрибации аудио

Простой и эффективный сервис для транскрибации аудиофайлов в текст с использованием OpenAI Whisper.

## 🎯 Описание

TurboScribe - это веб-приложение для транскрибации аудиофайлов в текст. Сервис использует мощную модель Whisper от OpenAI для обеспечения высокого качества распознавания речи на русском и других языках.

## ✨ Основные возможности

- **Высокое качество транскрибации** - использует модель Whisper (turbo, large, medium, small) для максимальной точности
- **Поддержка множества форматов** - MP3, WAV, OGG, MP4, AVI, MOV, MKV и другие
- **Многоязычность** - поддержка русского, английского и автоопределения языка
- **Простой интерфейс** - минималистичный и интуитивно понятный
- **Real-time обновления** - отслеживание прогресса через WebSocket
- **RESTful API** - полная документация Swagger
- **Docker-контейнеризация** - легкое развертывание

## 🏗️ Архитектура

### Backend (NestJS + TypeScript)
- **Framework**: NestJS с TypeScript
- **База данных**: PostgreSQL с TypeORM
- **Транскрибация**: OpenAI Whisper (Python)
- **WebSocket**: Socket.IO для real-time обновлений
- **Документация**: Swagger/OpenAPI

### Frontend (React + TypeScript)
- **Framework**: React 18 с TypeScript
- **UI Library**: Material-UI (MUI)
- **Стилизация**: Emotion
- **Анимации**: Framer Motion
- **Уведомления**: React Hot Toast

### Инфраструктура
- **Контейнеризация**: Docker + Docker Compose
- **База данных**: PostgreSQL
- **Обработка аудио**: FFmpeg
- **Python окружение**: для Whisper

## 📁 Структура проекта

```
turboscribe/
├── backend/                 # Backend приложение (NestJS)
│   ├── src/
│   │   ├── modules/
│   │   │   ├── file/        # Модуль работы с файлами
│   │   │   └── transcription/ # Модуль транскрибации
│   │   ├── config/          # Конфигурация
│   │   └── main.ts          # Точка входа
│   ├── scripts/             # Python скрипты для Whisper
│   ├── uploads/             # Загруженные файлы
│   └── Dockerfile
├── frontend/                # Frontend приложение (React)
│   ├── src/
│   │   ├── components/      # React компоненты
│   │   ├── pages/           # Страницы приложения
│   │   ├── services/        # API и WebSocket сервисы
│   │   └── App.tsx
│   └── Dockerfile
├── docker-compose.yml       # Docker Compose конфигурация
├── nginx.conf              # Nginx конфигурация
└── README.md
```

## 🚀 Быстрый старт

### Предварительные требования

- Docker и Docker Compose
- Git

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd turboscribe
```

### 2. Настройка переменных окружения

Скопируйте файлы конфигурации:

```bash
# Основные переменные окружения
cp env.example .env

# Backend переменные
cp backend/env.example backend/.env

# Frontend переменные
cp frontend/env.example frontend/.env
```

### 3. Запуск приложения

#### Для разработки (рекомендуется)
```bash
# Запуск всех сервисов в режиме разработки
docker-compose -f docker-compose.dev.yml up -d

# Просмотр логов
docker-compose -f docker-compose.dev.yml logs -f
```

#### Для продакшена
```bash
# Запуск всех сервисов
docker-compose up -d

# Просмотр логов
docker-compose logs -f
```

### 4. Доступ к приложению

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Swagger документация**: http://localhost:3001/api

## 🔧 Конфигурация

### Переменные окружения

#### Основные (.env)
```env
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3001
```

#### Backend (backend/.env)
```env
# База данных
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=turboscribe
DATABASE_PASSWORD=turboscribe123
DATABASE_NAME=turboscribe_db

# Whisper настройки
WHISPER_LANGUAGE=ru
WHISPER_MODEL=turbo  # Доступны: turbo, large, medium, small, base, tiny
PYTHON_PATH=python3

# Сервер
PORT=3001
```

#### Frontend (frontend/.env)
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_WS_URL=http://localhost:3001
```

## 📊 API Документация

### Основные эндпоинты

#### Файлы
- `POST /files/upload` - Загрузка аудиофайла
- `GET /files` - Получение списка файлов
- `GET /files/:id` - Получение информации о файле
- `DELETE /files/:id` - Удаление файла

#### Транскрибация
- `POST /transcription/start` - Запуск транскрибации
- `GET /transcription` - Получение всех транскрибаций
- `GET /transcription/:id` - Получение результата транскрибации
- `DELETE /transcription/:id` - Удаление транскрибации

### Примеры запросов

#### Запуск транскрибации
```bash
curl -X POST http://localhost:3001/transcription/start \
  -H "Content-Type: application/json" \
  -d '{
    "audioFileId": "uuid-here",
    "language": "ru",
    "model": "turbo",
    "temperature": 0.2,
    "compressionRatioThreshold": 2.6,
    "logprobThreshold": -1.0,
    "noSpeechThreshold": 0.4,
    "conditionOnPreviousText": false,
    "initialPrompt": "Это аудиозапись на русском языке"
  }'
```

#### Получение результата
```bash
curl http://localhost:3001/transcription/uuid-here
```

## 🎨 Интерфейс

### Главная страница
- Простая форма загрузки файлов
- Выбор модели Whisper (Turbo, Large, Medium, Small, Base, Tiny)
- Выбор языка (Русский, English, Автоопределение)
- Расширенные настройки качества транскрибации
- Кнопка запуска транскрибации

### Страница транскрибаций
- Список всех транскрибаций
- Статус обработки (processing, completed, failed)
- Прогресс выполнения
- Результаты транскрибации

## 🔄 WebSocket события

### Клиент → Сервер
- `join_transcription_room` - Присоединение к комнате транскрибации

### Сервер → Клиент
- `progress_update` - Обновление прогресса
- `transcription_complete` - Завершение транскрибации
- `transcription_error` - Ошибка транскрибации

## 🐳 Docker

### Сборка образов

```bash
# Сборка всех образов
docker-compose build

# Сборка конкретного сервиса
docker-compose build backend
docker-compose build frontend
```

### Управление контейнерами

#### Для разработки
```bash
# Запуск
docker-compose -f docker-compose.dev.yml up -d

# Остановка
docker-compose -f docker-compose.dev.yml down

# Перезапуск
docker-compose -f docker-compose.dev.yml restart

# Просмотр логов
docker-compose -f docker-compose.dev.yml logs -f backend
docker-compose -f docker-compose.dev.yml logs -f frontend
```

#### Для продакшена
```bash
# Запуск
docker-compose up -d

# Остановка
docker-compose down

# Перезапуск
docker-compose restart

# Просмотр логов
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Очистка

#### Для разработки
```bash
# Удаление контейнеров и сетей
docker-compose -f docker-compose.dev.yml down

# Удаление с очисткой volumes
docker-compose -f docker-compose.dev.yml down -v

# Удаление образов
docker-compose -f docker-compose.dev.yml down --rmi all
```

#### Для продакшена
```bash
# Удаление контейнеров и сетей
docker-compose down

# Удаление с очисткой volumes
docker-compose down -v

# Удаление образов
docker-compose down --rmi all
```

## 🗄️ База данных

### Структура таблиц

#### audio_files
- `id` (UUID) - Уникальный идентификатор
- `original_name` (VARCHAR) - Оригинальное имя файла
- `filepath` (VARCHAR) - Путь к файлу
- `mimetype` (VARCHAR) - MIME тип файла
- `size` (BIGINT) - Размер файла в байтах
- `created_at` (TIMESTAMP) - Дата создания
- `updated_at` (TIMESTAMP) - Дата обновления

#### transcription_results
- `id` (UUID) - Уникальный идентификатор
- `audio_file_id` (UUID, nullable) - Ссылка на аудиофайл (может быть NULL)
- `language` (VARCHAR) - Язык транскрибации
- `model` (VARCHAR) - Модель Whisper
- `progress` (INT) - Прогресс (0-100)
- `status` (ENUM) - Статус (queued, processing, completed, failed)
- `error_message` (TEXT) - Сообщение об ошибке
- `processing_time` (DOUBLE PRECISION) - Время обработки в секундах
- `text_file_path` (VARCHAR) - Путь к файлу с текстом
- `segments_file_path` (VARCHAR) - Путь к файлу с сегментами
- `created_at` (TIMESTAMP) - Дата создания
- `updated_at` (TIMESTAMP) - Дата обновления

**Важно**: Транскрипции сохраняются в базе данных и не удаляются автоматически. Аудиофайлы также сохраняются для возможного повторного использования.

### Миграции

```bash
# Применение миграций (автоматически при запуске)
# Миграции находятся в backend/migrations/
```

## 🧪 Разработка

### Локальная разработка

#### Backend
```bash
cd backend
npm install
npm run start:dev
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

### Тестирование

```bash
# Backend тесты
cd backend
npm run test
npm run test:e2e

# Frontend тесты
cd frontend
npm test
```

### Линтинг

```bash
# Backend
cd backend
npm run lint
npm run lint:fix

# Frontend
cd frontend
npm run lint
npm run lint:fix
```

## 📝 Логирование

### Backend логи
- Консольные логи в development режиме
- Структурированные логи в production

### Мониторинг
- Логи транскрибаций
- Ошибки обработки
- Метрики производительности

## 🔒 Безопасность

### Файлы
- Ограничение типов файлов
- Максимальный размер файла (100MB)
- Валидация MIME типов

### API
- Валидация входных данных
- Обработка ошибок
- CORS настройки

## 🚀 Производственное развертывание

### Рекомендации

1. **Переменные окружения**
   - Установите `NODE_ENV=production`
   - Настройте безопасные пароли БД
   - Настройте домены и SSL

2. **База данных**
   - Используйте внешнюю PostgreSQL
   - Настройте резервное копирование
   - Мониторинг производительности

3. **Файловое хранилище**
   - Используйте внешнее хранилище (S3, MinIO)
   - Настройте очистку старых файлов
   - Мониторинг дискового пространства

4. **Мониторинг**
   - Настройте логирование
   - Мониторинг ресурсов
   - Алерты при ошибках

### Пример production docker-compose.yml

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    environment:
      - NODE_ENV=production
      - DATABASE_HOST=your-db-host
      - DATABASE_PASSWORD=secure-password
    restart: unless-stopped

  frontend:
    build: ./frontend
    environment:
      - REACT_APP_API_URL=https://your-api-domain.com
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    restart: unless-stopped
```

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте feature ветку (`git checkout -b feature/amazing-feature`)
3. Commit изменения (`git commit -m 'Add amazing feature'`)
4. Push в ветку (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

## 📄 Лицензия

Этот проект лицензирован под MIT License - см. файл [LICENSE](LICENSE) для деталей.

## 🆘 Поддержка

Если у вас возникли вопросы или проблемы:

1. Проверьте [Issues](https://github.com/your-repo/issues)
2. Создайте новый Issue с подробным описанием
3. Приложите логи и конфигурацию

## 🔄 Обновления

### v1.0.0
- Базовая функциональность транскрибации с поддержкой GPU (CUDA)
- Оптимизированный Python скрипт с расширенными настройками
- Web интерфейс с продвинутой конфигурацией
- REST API с дополнительными параметрами транскрибации
- Docker поддержка с оптимизацией для RTX 4070 Ti
- Поддержка моделей Whisper: turbo, large, medium, small, base, tiny
- Реальный прогресс транскрибации через WebSocket
- Фильтрация языков и улучшенная обработка аудио

---

**TurboScribe** - простой и эффективный способ транскрибации аудио в текст! 🎵➡️📝