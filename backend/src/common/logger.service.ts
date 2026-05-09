import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggerService extends Logger {
  constructor(private configService: ConfigService) {
    super();
  }

  logTranscriptionStart(fileId: string, fileName: string, model: string) {
    this.log(`🎵 Starting transcription for file ${fileName} (${fileId}) with model ${model}`);
  }

  logTranscriptionComplete(fileId: string, processingTime: number) {
    this.log(`✅ Transcription completed for file ${fileId} in ${processingTime}s`);
  }

  logTranscriptionError(fileId: string, error: string) {
    this.error(`❌ Transcription failed for file ${fileId}: ${error}`);
  }

  logFileUpload(fileName: string, size: number) {
    this.log(`📁 File uploaded: ${fileName} (${(size / 1024 / 1024).toFixed(2)} MB)`);
  }

  logSystemEvent(event: string, details?: any) {
    this.log(`🔧 System event: ${event}`, details ? JSON.stringify(details) : '');
  }

  logApiRequest(method: string, url: string, statusCode: number, responseTime: number) {
    const emoji = statusCode >= 400 ? '❌' : statusCode >= 300 ? '⚠️' : '✅';
    this.log(`${emoji} ${method} ${url} - ${statusCode} (${responseTime}ms)`);
  }
}
