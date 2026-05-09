# === БАЗОВЫЙ ОБРАЗ С СИСТЕМНЫМИ ЗАВИСИМОСТЯМИ ===
FROM node:20-bullseye as base

# Устанавливаем системные зависимости
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    git \
    curl \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Устанавливаем PyTorch с CUDA поддержкой и OpenAI Whisper
RUN pip3 install --no-cache-dir \
    torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118 && \
    pip3 install --no-cache-dir openai-whisper librosa soundfile

# Проверяем CUDA доступность
RUN python3 -c "import torch; print(f'CUDA available: {torch.cuda.is_available()}')"

# === DEPENDENCIES STAGE ===
FROM base as dependencies

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем ВСЕ зависимости (dev + prod)
RUN npm ci && npm cache clean --force

# === BUILDER STAGE ===
FROM dependencies as builder

# Копируем исходный код
COPY . .

# Сборка приложения
RUN npm run build

# === PRODUCTION STAGE ===
FROM base as production

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем только production зависимости
RUN npm ci --only=production && npm cache clean --force

# Копируем собранное приложение из builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/scripts ./scripts

# Создаем папки
RUN mkdir -p uploads logs

# Создаем пользователя
RUN useradd -m -s /bin/bash appuser && \
    mkdir -p /home/appuser/.cache/whisper && \
    chown -R appuser:appuser /app /home/appuser/.cache && \
    chmod -R 755 /home/appuser/.cache
USER appuser

EXPOSE 3000

# Здоровье контейнера
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/ || exit 1

CMD ["node", "dist/src/main"]

# === DEVELOPMENT STAGE ===
FROM dependencies as development

# Копируем исходный код
COPY . .

# Создаем пользователя сначала
RUN useradd -m -s /bin/bash appuser

# Создаем директории для загрузок и логов с правильными правами
RUN mkdir -p uploads/audio uploads/transcriptions uploads/temp && \
    mkdir -p logs/application logs/errors logs/transcriptions logs/audit && \
    mkdir -p /home/appuser/.cache/whisper && \
    chown -R appuser:appuser /app /home/appuser/.cache && \
    chmod -R 755 uploads /home/appuser/.cache

USER appuser

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
