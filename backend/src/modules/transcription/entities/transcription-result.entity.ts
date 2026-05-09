import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AudioFile } from '../../file/entities/audio-file.entity';

@Entity('transcription_results')
export class TranscriptionResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Связь с аудиофайлом
  @Column('uuid', { name: 'audio_file_id', nullable: true })
  audioFileId: string;

  @ManyToOne(() => AudioFile, (audioFile) => audioFile.transcriptionResults, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'audio_file_id' })
  audioFile: AudioFile;

  // Основные параметры транскрибации
  @Column()
  language: string;

  @Column()
  model: string;

  @Column({ type: 'int', default: 0 })
  progress: number;

  @Column({
    type: 'enum',
    enum: ['processing', 'completed', 'failed', 'queued'],
    default: 'processing',
  })
  status: 'processing' | 'completed' | 'failed' | 'queued';

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ type: 'double precision', nullable: true })
  confidence?: number;

  @Column({ name: 'processing_time', type: 'double precision', nullable: true })
  processingTime?: number;

  @Column({ name: 'estimated_time_remaining', type: 'int', nullable: true })
  estimatedTimeRemaining?: number;

  @Column({ name: 'transcription_params', type: 'jsonb', nullable: true })
  transcriptionParams?: any;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'cache_key', type: 'varchar', length: 255, nullable: true })
  cacheKey?: string;

  @Column({ name: 'text_file_size', type: 'int', nullable: true })
  textFileSize?: number;

  @Column({ name: 'segments_file_size', type: 'int', nullable: true })
  segmentsFileSize?: number;

  // Пути к файлам результатов
  @Column({ name: 'text_file_path', nullable: true })
  textFilePath?: string;

  @Column({ name: 'segments_file_path', nullable: true })
  segmentsFilePath?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
