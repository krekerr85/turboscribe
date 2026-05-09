import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { TranscriptionResult } from '../modules/transcription/entities/transcription-result.entity';
import { AudioFile } from '../modules/file/entities/audio-file.entity';

const configService = new ConfigService();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get('DATABASE_HOST', 'localhost'),
  port: configService.get('DATABASE_PORT', 5432),
  username: configService.get('DATABASE_USERNAME', 'turboscribe'),
  password: configService.get('DATABASE_PASSWORD', 'turboscribe123'),
  database: configService.get('DATABASE_NAME', 'turboscribe_db'),
  entities: [TranscriptionResult, AudioFile],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false, // В продакшене должно быть false
  logging: true,
});
