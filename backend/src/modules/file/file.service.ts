import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import { promisify } from 'util';
import { stat, writeFileSync } from 'fs';
import { join, extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { AudioFile } from './entities/audio-file.entity';

const statAsync = promisify(stat);

@Injectable()
export class FileService {
  private readonly audioUploadDir: string;

  constructor(
    @InjectRepository(AudioFile)
    private audioFileRepository: Repository<AudioFile>,
    private configService: ConfigService,
  ) {
    // Настройка пути к ffmpeg
    if (ffmpegStatic) {
      ffmpeg.setFfmpegPath(ffmpegStatic);
    }
    
    // Получаем путь для загрузки аудиофайлов
    this.audioUploadDir = this.configService.get<string>('AUDIO_UPLOAD_DIR', '/app/uploads/audio');
  }

  async createAudioFile(file: Express.Multer.File): Promise<AudioFile> {
    console.log('Received file:', {
      originalname: file.originalname,
      filename: file.filename,
      path: file.path,
      destination: file.destination,
      mimetype: file.mimetype,
      size: file.size,
      hasBuffer: !!file.buffer,
      bufferSize: file.buffer?.length
    });

    // Генерируем уникальное имя файла
    const uniqueFilename = `${uuidv4()}${extname(file.originalname || '.mp3')}`;
    const filepath = join(this.audioUploadDir, uniqueFilename);

    // Сохраняем файл из буфера на диск
    try {
      // Создаем директорию если её нет
      const fs = require('fs');
      const path = require('path');
      const dir = path.dirname(filepath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      writeFileSync(filepath, file.buffer);
      console.log('File saved successfully to:', filepath);
      
    } catch (error) {
      console.error('Error saving file:', error);
      throw new Error(`Failed to save file: ${error.message}`);
    }

    const audioFile = new AudioFile();
    // Исправляем кодировку для кириллицы
    const decodedOriginalName = Buffer.from(file.originalname || 'unknown', 'latin1').toString('utf8');
    audioFile.originalName = decodedOriginalName;
    audioFile.filename = uniqueFilename;
    audioFile.filepath = filepath;
    audioFile.mimetype = file.mimetype || 'application/octet-stream';
    audioFile.size = file.size || 0;

    // Получаем длительность аудио
    try {
      const durationFloat = await this.getAudioDuration(audioFile.filepath);
      audioFile.duration = Math.round(durationFloat); // Округляем до целого числа секунд
    } catch (error) {
      console.warn('Не удалось получить длительность аудио:', error.message);
    }

    return this.audioFileRepository.save(audioFile);
  }

  async findById(id: string): Promise<AudioFile> {
    const audioFile = await this.audioFileRepository.findOne({
      where: { id },
      relations: ['transcriptionResults'],
    });

    if (!audioFile) {
      throw new NotFoundException(`Аудиофайл с ID ${id} не найден`);
    }

    return audioFile;
  }

  async findAll(): Promise<AudioFile[]> {
    return this.audioFileRepository.find({
      relations: ['transcriptionResults'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(
    id: string,
    status: 'uploaded' | 'processing' | 'completed' | 'failed',
  ): Promise<AudioFile> {
    await this.audioFileRepository.update(id, { status });
    return this.findById(id);
  }

  async deleteFile(id: string): Promise<void> {
    const audioFile = await this.findById(id);
    
    // Удаляем файл с диска (опционально)
    try {
      const fs = require('fs').promises;
      await fs.unlink(audioFile.filepath);
    } catch (error) {
      console.warn('Не удалось удалить файл с диска:', error.message);
    }

    await this.audioFileRepository.remove(audioFile);
  }

  private async getAudioDuration(filepath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filepath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(metadata.format.duration || 0);
      });
    });
  }

  async convertToWav(inputPath: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .toFormat('wav')
        .audioChannels(1) // Mono
        .audioFrequency(16000) // 16kHz - оптимально для Whisper
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .save(outputPath);
    });
  }
}
