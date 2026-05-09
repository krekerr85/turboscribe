import { WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';
import { join } from 'path';
import 'winston-daily-rotate-file';

// Красивые цвета для консоли
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

winston.addColors(colors);

// Формат для консоли с эмодзи и цветами
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, stack, context, ...meta }) => {
    let emoji = '📝';
    if (level.includes('error')) emoji = '❌';
    else if (level.includes('warn')) emoji = '⚠️';
    else if (level.includes('info')) emoji = 'ℹ️';
    else if (level.includes('http')) emoji = '🌐';
    else if (level.includes('debug')) emoji = '🐛';

    const contextStr = context ? `[${context}] ` : '';
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    const stackStr = stack ? `\n${stack}` : '';
    
    return `${emoji} ${timestamp} ${level}: ${contextStr}${message}${metaStr}${stackStr}`;
  })
);

// Формат для файлов (JSON)
const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Создание транспорта для ротации файлов
const createDailyRotateFileTransport = (level: string, filename: string, subfolder: string = '') =>
  new winston.transports.DailyRotateFile({
    level: level,
    filename: join(process.cwd(), 'logs', subfolder, `${filename}-%DATE%.log`),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '30d', // Храним логи 30 дней
    format: fileFormat,
    auditFile: join(process.cwd(), 'logs', subfolder, `${filename}-audit.json`),
  });

export const winstonConfig: WinstonModuleOptions = {
  level: process.env.LOG_LEVEL || 'info',
  defaultMeta: { service: 'turboscribe-api' },
  transports: [
    // Консоль с красивым форматированием
    new winston.transports.Console({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: consoleFormat,
    }),
    
    // Общие логи приложения
    createDailyRotateFileTransport('info', 'application', 'application'),
    createDailyRotateFileTransport('error', 'errors', 'errors'),
    
    // Критические ошибки
    new winston.transports.DailyRotateFile({
      level: 'error',
      filename: join(process.cwd(), 'logs', 'errors', 'critical-errors-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '50m',
      maxFiles: '90d', // Критические ошибки храним 90 дней
      format: fileFormat,
      auditFile: join(process.cwd(), 'logs', 'errors', 'critical-errors-audit.json'),
    }),
    
    // Логи транскрибаций
    new winston.transports.DailyRotateFile({
      level: 'info',
      filename: join(process.cwd(), 'logs', 'transcriptions', 'transcriptions-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '30m',
      maxFiles: '60d',
      format: fileFormat,
      auditFile: join(process.cwd(), 'logs', 'transcriptions', 'transcriptions-audit.json'),
    }),
  ],
  
  // Обработка необработанных исключений
  exceptionHandlers: [
    new winston.transports.DailyRotateFile({
      filename: join(process.cwd(), 'logs', 'errors', 'exceptions-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '50m',
      maxFiles: '90d',
      format: fileFormat,
    }),
  ],
  
  // Обработка необработанных промисов
  rejectionHandlers: [
    new winston.transports.DailyRotateFile({
      filename: join(process.cwd(), 'logs', 'errors', 'rejections-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '50m',
      maxFiles: '90d',
      format: fileFormat,
    }),
  ],
};
