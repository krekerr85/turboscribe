import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { spawn } from 'child_process';
import { promisify } from 'util';
import { writeFile, readFile } from 'fs';
import { join } from 'path';
import { TranscriptionResult } from './entities/transcription-result.entity';
import { AudioFile } from '../file/entities/audio-file.entity';
import { FileService } from '../file/file.service';
import { TranscribeDto } from './dto/transcribe.dto';
import { TranscriptionGateway } from './transcription.gateway';

// Интерфейс для результата транскрибации с контентом
interface TranscriptionResultWithContent extends TranscriptionResult {
  text?: string;
  segments?: any[];
}

const writeFileAsync = promisify(writeFile);
const readFileAsync = promisify(readFile);

@Injectable()
export class TranscriptionService {
  private readonly transcriptionOutputDir: string;
  private isProcessing = false;
  private processingQueue: string[] = [];

  constructor(
    @InjectRepository(TranscriptionResult)
    private transcriptionRepository: Repository<TranscriptionResult>,
    @InjectRepository(AudioFile)
    private audioFileRepository: Repository<AudioFile>,
    private fileService: FileService,
    private configService: ConfigService,
    private transcriptionGateway: TranscriptionGateway,
  ) {
    this.transcriptionOutputDir = this.configService.get<string>('TRANSCRIPTION_OUTPUT_DIR', '/app/uploads/transcriptions');
    
    // Инициализируем состояние при запуске
    this.initializeQueueState();
  }

  async startTranscription(transcribeDto: TranscribeDto): Promise<TranscriptionResult> {
    const { 
      audioFileId, 
      language, 
      model, 
      description,
      initial_prompt,
      temperature,
      compression_ratio_threshold,
      logprob_threshold,
      no_speech_threshold,
      condition_on_previous_text
    } = transcribeDto;

    // Проверяем существование файла
    const audioFile = await this.fileService.findById(audioFileId);
    
    if (!audioFile) {
      throw new NotFoundException('Аудиофайл не найден');
    }

    // Создаем запись результата транскрибации
    const transcriptionResult = new TranscriptionResult();
    transcriptionResult.audioFileId = audioFileId;
    transcriptionResult.language = language || this.configService.get('WHISPER_LANGUAGE', 'ru');
    transcriptionResult.model = model || this.configService.get('WHISPER_MODEL', 'large');
    transcriptionResult.description = description;

    // Сохраняем параметры транскрибации
    transcriptionResult.transcriptionParams = {
      initial_prompt,
      temperature,
      compression_ratio_threshold,
      logprob_threshold,
      no_speech_threshold,
      condition_on_previous_text
    };

    // Определяем статус в зависимости от очереди
    if (this.isProcessing) {
      transcriptionResult.status = 'queued';
    } else {
      transcriptionResult.status = 'processing';
      this.isProcessing = true;
    }

    await this.transcriptionRepository.save(transcriptionResult);

    // Добавляем в очередь после сохранения, когда ID уже существует
    if (transcriptionResult.status === 'queued') {
      this.processingQueue.push(transcriptionResult.id);
      console.log(`Транскрибация ${transcriptionResult.id} добавлена в очередь. Позиция: ${this.processingQueue.length}, isProcessing: ${this.isProcessing}`);
    } else {
      console.log(`Транскрибация ${transcriptionResult.id} запускается сразу. isProcessing: ${this.isProcessing}`);
    }

    // Запускаем обработку только если это первая транскрибация
    if (transcriptionResult.status === 'processing') {
      this.processTranscription(transcriptionResult.id, audioFile).catch((error) => {
        console.error('Ошибка при обработке транскрибации:', error);
        this.handleTranscriptionError(transcriptionResult.id, error.message);
      });
    }

    // Возвращаем результат с загруженной связью audioFile
    const resultWithAudioFile = await this.transcriptionRepository.findOne({
      where: { id: transcriptionResult.id },
      relations: ['audioFile'],
    });

    return resultWithAudioFile || transcriptionResult;
  }

  async getTranscriptionResult(id: string): Promise<TranscriptionResultWithContent> {
    const result = await this.transcriptionRepository.findOne({
      where: { id },
      relations: ['audioFile'],
    });

    if (!result) {
      throw new NotFoundException(`Результат транскрибации с ID ${id} не найден`);
    }

    // Читаем текст и сегменты из файлов, если они есть
    const resultWithContent: TranscriptionResultWithContent = { ...result };
    
    if (result.textFilePath) {
      try {
        resultWithContent.text = await readFileAsync(result.textFilePath, 'utf8');
      } catch (error) {
        console.warn(`Не удалось прочитать файл с текстом: ${result.textFilePath}`, error);
      }
    }
    
    if (result.segmentsFilePath) {
      try {
        const segmentsContent = await readFileAsync(result.segmentsFilePath, 'utf8');
        resultWithContent.segments = JSON.parse(segmentsContent);
      } catch (error) {
        console.warn(`Не удалось прочитать файл с сегментами: ${result.segmentsFilePath}`, error);
      }
    }

    return resultWithContent;
  }

  async getAllTranscriptions(): Promise<TranscriptionResultWithContent[]> {
    try {
      const data = await this.transcriptionRepository.find({
        relations: ['audioFile'],
        order: { createdAt: 'DESC' },
      });

      console.log(`Found ${data.length} transcriptions in database`);

      // Читаем текст и сегменты из файлов для каждого результата
      const dataWithContent = await Promise.all(
        data.map(async (transcription) => {
          const resultWithContent: TranscriptionResultWithContent = { ...transcription };
          
          if (transcription.textFilePath) {
            try {
              resultWithContent.text = await readFileAsync(transcription.textFilePath, 'utf8');
            } catch (error) {
              console.warn(`Не удалось прочитать файл с текстом: ${transcription.textFilePath}`, error);
              resultWithContent.text = '';
            }
          }
          
          if (transcription.segmentsFilePath) {
            try {
              const segmentsContent = await readFileAsync(transcription.segmentsFilePath, 'utf8');
              resultWithContent.segments = JSON.parse(segmentsContent);
            } catch (error) {
              console.warn(`Не удалось прочитать файл с сегментами: ${transcription.segmentsFilePath}`, error);
              resultWithContent.segments = [];
            }
          }
          
          return resultWithContent;
        })
      );

      console.log(`Returning ${dataWithContent.length} transcriptions with content`);
      return dataWithContent;
    } catch (error) {
      console.error('Error in getAllTranscriptions:', error);
      throw error;
    }
  }

  async getTranscriptionsByAudioFile(audioFileId: string): Promise<TranscriptionResult[]> {
    return this.transcriptionRepository.find({
      where: { audioFileId },
      order: { createdAt: 'DESC' },
    });
  }

  async deleteTranscription(id: string): Promise<void> {
    const transcription = await this.transcriptionRepository.findOne({
      where: { id },
    });

    if (!transcription) {
      throw new NotFoundException(`Транскрипция с ID ${id} не найдена`);
    }

    await this.transcriptionRepository.remove(transcription);
  }

  private async processTranscription(transcriptionId: string, audioFile: AudioFile): Promise<void> {
    const startTime = Date.now();
    try {
      // Путь к Python скрипту для Whisper
      const pythonScriptPath = join(process.cwd(), 'scripts', 'whisper_transcribe.py');
      
      // Создаем Python скрипт если его нет
      await this.ensureWhisperScript(pythonScriptPath);

      const transcriptionResult = await this.transcriptionRepository.findOne({
        where: { id: transcriptionId },
      });

      if (!transcriptionResult) {
        throw new Error('Результат транскрибации не найден');
      }

      console.log('Starting transcription for file:', {
        filepath: audioFile.filepath,
        model: transcriptionResult.model,
        language: transcriptionResult.language,
        originalName: audioFile.originalName
      });

      // Отправляем начальное обновление прогресса
      this.transcriptionGateway.emitProgressUpdate(transcriptionId, 0, 'processing');

      // Вызываем Python скрипт Whisper
      const result = await this.runWhisperTranscription(
        audioFile.filepath,
        transcriptionResult.model,
        transcriptionResult.language,
        transcriptionId,
        transcriptionResult.transcriptionParams,
      );

      // Сохраняем результат в файлы
      const textFilePath = join(this.transcriptionOutputDir, `transcription_${transcriptionId}_text.txt`);
      const segmentsFilePath = join(this.transcriptionOutputDir, `transcription_${transcriptionId}_segments.json`);
      
      // Сохраняем текст
      await writeFileAsync(textFilePath, result.text, 'utf8');
      
      // Сохраняем сегменты
      await writeFileAsync(segmentsFilePath, JSON.stringify(result.segments, null, 2), 'utf8');

      // Рассчитываем время обработки в секундах с точностью до 2 знаков
      const processingTime = Number(((Date.now() - startTime) / 1000).toFixed(2));
      
      console.log(`Saving processing time: ${processingTime} seconds for transcription ${transcriptionId}`);

      // Сохраняем метаданные
      const updateData = {
        textFilePath: textFilePath,
        segmentsFilePath: segmentsFilePath,
        progress: 100,
        status: 'completed' as const,
        processingTime: processingTime,
      };
      
      console.log('Update data:', updateData);
      
      const updateResult = await this.transcriptionRepository.update(transcriptionId, updateData);
      console.log('Update result:', updateResult);

      // Проверяем, что данные действительно сохранились
      const savedTranscription = await this.transcriptionRepository.findOne({
        where: { id: transcriptionId }
      });
      console.log('Saved transcription processing_time:', savedTranscription?.processingTime);

      // Отправляем финальное обновление прогресса
      this.transcriptionGateway.emitProgressUpdate(transcriptionId, 100, 'completed');
      
      // Отправляем событие завершения транскрибации с результатом
      const completedResult = await this.getTranscriptionResult(transcriptionId);
      this.transcriptionGateway.emitTranscriptionComplete(transcriptionId, completedResult);

      // Не удаляем аудио файл после завершения транскрипции
      // Пользователь может захотеть создать еще одну транскрипцию с теми же параметрами
      console.log(`Транскрипция завершена для файла ${audioFile.originalName}. Аудиофайл сохранен для возможного повторного использования.`);

      // Обрабатываем следующую транскрибацию из очереди
      await this.processNextInQueue();

    } catch (error) {
      await this.handleTranscriptionError(transcriptionId, error.message);
      // Даже при ошибке обрабатываем следующую транскрибацию
      await this.processNextInQueue();
      throw error;
    }
  }

  private async handleTranscriptionError(transcriptionId: string, errorMessage: string): Promise<void> {
    await this.transcriptionRepository.update(transcriptionId, {
      status: 'failed',
      errorMessage,
    });

    // Отправляем уведомление об ошибке через WebSocket
    this.transcriptionGateway.emitTranscriptionError(transcriptionId, errorMessage);
  }

  private async processNextInQueue(): Promise<void> {
    console.log(`processNextInQueue вызван. Очередь: ${this.processingQueue.length} элементов, isProcessing: ${this.isProcessing}`);
    
    // Сбрасываем флаг обработки, так как текущая транскрибация завершена
    this.isProcessing = false;
    
    // Если есть транскрибации в очереди, берем следующую
    if (this.processingQueue.length > 0) {
      const nextTranscriptionId = this.processingQueue.shift();
      if (nextTranscriptionId) {
        console.log(`Начинаем обработку следующей транскрибации из очереди: ${nextTranscriptionId}`);
        
        // Обновляем статус на processing
        await this.transcriptionRepository.update(nextTranscriptionId, {
          status: 'processing',
          progress: 0,
        });

        // Отправляем WebSocket уведомление об изменении статуса
        this.transcriptionGateway.emitProgressUpdate(nextTranscriptionId, 0, 'processing');

        // Получаем данные транскрибации
        const transcriptionResult = await this.transcriptionRepository.findOne({
          where: { id: nextTranscriptionId },
          relations: ['audioFile'],
        });

        if (transcriptionResult && transcriptionResult.audioFile) {
          this.isProcessing = true;
          
          // Запускаем обработку
          this.processTranscription(nextTranscriptionId, transcriptionResult.audioFile).catch((error) => {
            console.error('Ошибка при обработке транскрибации из очереди:', error);
            this.handleTranscriptionError(nextTranscriptionId, error.message);
          });
        } else {
          console.error(`Не удалось найти транскрибацию или аудиофайл для ID: ${nextTranscriptionId}`);
          // Если не удалось найти транскрибацию, помечаем её как failed и пробуем следующую
          await this.transcriptionRepository.update(nextTranscriptionId, {
            status: 'failed',
            errorMessage: 'Транскрибация не найдена при обработке очереди'
          });
          // Пробуем следующую
          await this.processNextInQueue();
        }
      }
    } else {
      // Если очередь пуста, логируем это
      console.log('Очередь транскрибаций пуста');
    }
  }

  private async initializeQueueState(): Promise<void> {
    try {
      // Проверяем, есть ли активные транскрибации в базе данных
      const activeTranscriptions = await this.transcriptionRepository.find({
        where: [
          { status: 'processing' },
          { status: 'queued' }
        ],
        order: { createdAt: 'ASC' }
      });

      if (activeTranscriptions.length > 0) {
        console.log(`Найдено ${activeTranscriptions.length} активных транскрибаций при запуске сервиса`);
        
        // Сортируем: сначала processing, потом queued
        const processingTranscriptions = activeTranscriptions.filter(t => t.status === 'processing');
        const queuedTranscriptions = activeTranscriptions.filter(t => t.status === 'queued');
        
        if (processingTranscriptions.length > 0) {
          // Если есть processing, берем первую и продолжаем обработку
          const firstProcessing = processingTranscriptions[0];
          this.isProcessing = true;
          console.log(`Продолжаем обработку транскрибации: ${firstProcessing.id}`);
          
          // Запускаем обработку
          const audioFile = await this.fileService.findById(firstProcessing.audioFileId);
          if (audioFile) {
            this.processTranscription(firstProcessing.id, audioFile).catch((error) => {
              console.error('Ошибка при продолжении обработки транскрибации:', error);
              this.handleTranscriptionError(firstProcessing.id, error.message);
            });
          }
        }
        
        // Добавляем остальные в очередь
        const remainingTranscriptions = [...processingTranscriptions.slice(1), ...queuedTranscriptions];
        this.processingQueue = remainingTranscriptions.map(t => t.id);
        
        if (this.processingQueue.length > 0) {
          console.log(`Добавлено в очередь: ${this.processingQueue.length} транскрибаций`);
        }
        
        // Если нет processing, но есть queued, запускаем первую из очереди
        if (processingTranscriptions.length === 0 && queuedTranscriptions.length > 0) {
          const firstQueued = queuedTranscriptions[0];
          this.isProcessing = true;
          console.log(`Запускаем первую транскрибацию из очереди: ${firstQueued.id}`);
          
          // Обновляем статус на processing
          await this.transcriptionRepository.update(firstQueued.id, {
            status: 'processing',
            progress: 0,
          });
          
          // Отправляем WebSocket уведомление об изменении статуса
          this.transcriptionGateway.emitProgressUpdate(firstQueued.id, 0, 'processing');
          
          // Запускаем обработку
          const audioFile = await this.fileService.findById(firstQueued.audioFileId);
          if (audioFile) {
            this.processTranscription(firstQueued.id, audioFile).catch((error) => {
              console.error('Ошибка при запуске транскрибации из очереди:', error);
              this.handleTranscriptionError(firstQueued.id, error.message);
            });
          }
          
          // Добавляем остальные в очередь
          this.processingQueue = queuedTranscriptions.slice(1).map(t => t.id);
          
          if (this.processingQueue.length > 0) {
            console.log(`Добавлено в очередь: ${this.processingQueue.length} транскрибаций`);
          }
        }
      } else {
        console.log('Активных транскрибаций не найдено, очередь пуста');
        this.isProcessing = false;
        this.processingQueue = [];
      }
    } catch (error) {
      console.error('Ошибка при инициализации состояния очереди:', error);
      this.isProcessing = false;
      this.processingQueue = [];
    }
  }

  private async runWhisperTranscription(
    audioPath: string,
    model: string,
    language: string,
    transcriptionId: string,
    transcriptionParams?: any,
  ): Promise<{ text: string; segments: any[] }> {
    return new Promise((resolve, reject) => {
      const pythonPath = this.configService.get('PYTHON_PATH', 'python3');
      const scriptPath = join(process.cwd(), 'scripts', 'whisper_transcribe.py');
      
      // Создаем аргументы для Python скрипта
      const args = [scriptPath, audioPath, model, language];
      
      // Добавляем параметры транскрибации как отдельные аргументы
      if (transcriptionParams) {
        args.push(
          transcriptionParams.temperature?.toString() || '0.0',
          transcriptionParams.compression_ratio_threshold?.toString() || '2.4',
          transcriptionParams.logprob_threshold?.toString() || '-1.0',
          transcriptionParams.no_speech_threshold?.toString() || '0.6',
          transcriptionParams.condition_on_previous_text?.toString() || 'true',
          transcriptionParams.initial_prompt || ''
        );
      }
      
      console.log('Spawning Python process:', { pythonPath, args });
      
      const pythonProcess = spawn(pythonPath, args, {
        env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
      });

      let stdoutBuf: Buffer[] = [];
      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data: Buffer) => {
        stdoutBuf.push(data);
      });

      pythonProcess.stderr.on('data', (data: Buffer) => {
        const output = data.toString('utf8');
        stderr += output;
        
        // Обрабатываем прогресс
        const progressMatch = output.match(/(\d+)%\|/);
        if (progressMatch) {
          const progress = parseInt(progressMatch[1]);
          console.log(`Прогресс транскрипции: ${progress}%`);
          
          // Обновляем прогресс в базе данных
          this.transcriptionRepository.update(transcriptionId, { progress })
            .catch(err => console.error('Ошибка обновления прогресса:', err));
          
          // Отправляем обновление через WebSocket
          this.transcriptionGateway.emitProgressUpdate(transcriptionId, progress, 'processing');
        }
      });

      pythonProcess.on('close', (code) => {
        stdout = Buffer.concat(stdoutBuf).toString('utf8');
        try {
          const result = JSON.parse(stdout);
          
          if (result.error) {
            this.transcriptionGateway.emitTranscriptionError(transcriptionId, result.error);
            reject(new Error(`Python script error: ${result.error}`));
            return;
          }
          
          resolve(result);
        } catch (error) {
          if (code !== 0) {
            reject(new Error(`Python script failed with code ${code}: ${stderr}`));
          } else {
            reject(new Error(`Failed to parse transcription result: ${error.message}`));
          }
        }
      });

      pythonProcess.on('error', (error) => {
        reject(new Error(`Failed to start python process: ${error.message}`));
      });
    });
  }

  private async ensureWhisperScript(scriptPath: string): Promise<void> {
    const fs = require('fs').promises;
    
    try {
      await fs.access(scriptPath);
    } catch {
      // Создаем папку scripts если её нет
      await fs.mkdir(join(process.cwd(), 'scripts'), { recursive: true });
      
      // Создаем Python скрипт
      const pythonScript = `#!/usr/bin/env python3
import whisper
import sys
import json
import warnings

# Подавляем предупреждения
warnings.filterwarnings("ignore")

def transcribe_audio(audio_path, model_name, language):
    try:
        # Загружаем модель
        model = whisper.load_model(model_name)
        
        # Транскрибируем
        result = model.transcribe(
            audio_path,
            language=language,
            verbose=False,
            word_timestamps=True
        )
        
        return {
            "text": result["text"].strip(),
            "language": result["language"],
            "segments": result.get("segments", [])
        }
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")

if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python whisper_transcribe.py <audio_path> <model> <language>", file=sys.stderr)
        sys.exit(1)
    
    audio_path = sys.argv[1]
    model_name = sys.argv[2]
    language = sys.argv[3]
    
    try:
        result = transcribe_audio(audio_path, model_name, language)
        print(json.dumps(result, ensure_ascii=False))
    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)
`;
      
      await writeFileAsync(scriptPath, pythonScript);
      
      // Делаем скрипт исполняемым (Unix-системы)
      try {
        await fs.chmod(scriptPath, 0o755);
      } catch {
        // Игнорируем ошибку на Windows
      }
    }
  }
}