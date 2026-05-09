import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { DefaultNamingStrategy, NamingStrategyInterface } from 'typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TranscriptionModule } from './modules/transcription/transcription.module';
import { FileModule } from './modules/file/file.module';
import { AudioFile } from './modules/file/entities/audio-file.entity';
import { TranscriptionResult } from './modules/transcription/entities/transcription-result.entity';

// Кастомная стратегия именования для snake_case
class SnakeNamingStrategy extends DefaultNamingStrategy implements NamingStrategyInterface {
  columnName(propertyName: string, customName: string, embeddedPrefixes: string[]): string {
    return customName ? customName : propertyName.replace(/([A-Z])/g, '_$1').toLowerCase();
  }
}

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST', 'postgres'),
        port: configService.get('DATABASE_PORT', 5432),
        username: configService.get('DATABASE_USERNAME', 'turboscribe'),
        password: configService.get('DATABASE_PASSWORD', 'turboscribe123'),
        database: configService.get('DATABASE_NAME', 'turboscribe_db'),
        entities: [AudioFile, TranscriptionResult],
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
        namingStrategy: new SnakeNamingStrategy(),
      }),
      inject: [ConfigService],
    }),

    // File upload
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        storage: memoryStorage(),
        fileFilter: (req, file, callback) => {
          const allowedMimes = [
            'audio/mpeg',
            'audio/wav',
            'audio/ogg',
            'audio/mp4',
            'audio/flac',
            'audio/aac',
            'video/mp4',
            'video/avi',
            'video/mov',
            'video/mkv',
          ];
          if (allowedMimes.includes(file.mimetype)) {
            callback(null, true);
          } else {
            callback(new Error('Неподдерживаемый формат файла'), false);
          }
        },
        limits: {
          fileSize: 100 * 1024 * 1024, // 100MB
        },
      }),
      inject: [ConfigService],
    }),

    // Feature modules
    TranscriptionModule,
    FileModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
