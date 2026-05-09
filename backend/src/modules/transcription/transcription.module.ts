import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TranscriptionService } from './transcription.service';
import { TranscriptionController } from './transcription.controller';
import { TranscriptionGateway } from './transcription.gateway';
import { TranscriptionResult } from './entities/transcription-result.entity';
import { AudioFile } from '../file/entities/audio-file.entity';
import { FileModule } from '../file/file.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TranscriptionResult, AudioFile]),
    FileModule,
  ],
  controllers: [TranscriptionController],
  providers: [TranscriptionService, TranscriptionGateway],
  exports: [TranscriptionService, TranscriptionGateway],
})
export class TranscriptionModule {}
