import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { TranscriptionResult } from '../../transcription/entities/transcription-result.entity';

@Entity('audio_files')
export class AudioFile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'original_name' })
  originalName: string;

  @Column()
  filename: string;

  @Column()
  filepath: string;

  @Column()
  mimetype: string;

  @Column('bigint')
  size: number;

  @Column({ type: 'int', nullable: true })
  duration?: number;

  @Column({
    type: 'enum',
    enum: ['uploaded', 'processing', 'completed', 'failed'],
    default: 'uploaded',
  })
  status: 'uploaded' | 'processing' | 'completed' | 'failed';

  @OneToMany(() => TranscriptionResult, (result) => result.audioFile)
  transcriptionResults: TranscriptionResult[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
