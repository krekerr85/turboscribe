import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';

@Injectable()
export class FileStorageService {
  private readonly transcriptionsDir = join(process.cwd(), 'transcriptions');

  constructor() {
    this.ensureDirectoryExists();
  }

  private async ensureDirectoryExists() {
    try {
      await fs.access(this.transcriptionsDir);
    } catch {
      await fs.mkdir(this.transcriptionsDir, { recursive: true });
    }
  }

  async saveTranscriptionText(transcriptionId: string, text: string): Promise<string> {
    const filePath = join(this.transcriptionsDir, `${transcriptionId}.txt`);
    await fs.writeFile(filePath, text, 'utf-8');
    return filePath;
  }

  async saveTranscriptionSegments(transcriptionId: string, segments: any[]): Promise<string> {
    const filePath = join(this.transcriptionsDir, `${transcriptionId}_segments.json`);
    await fs.writeFile(filePath, JSON.stringify(segments, null, 2), 'utf-8');
    return filePath;
  }

  async getTranscriptionText(transcriptionId: string): Promise<string | null> {
    try {
      const filePath = join(this.transcriptionsDir, `${transcriptionId}.txt`);
      return await fs.readFile(filePath, 'utf-8');
    } catch {
      return null;
    }
  }

  async getTranscriptionSegments(transcriptionId: string): Promise<any[] | null> {
    try {
      const filePath = join(this.transcriptionsDir, `${transcriptionId}_segments.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return null;
    }
  }

  async deleteTranscriptionFiles(transcriptionId: string): Promise<void> {
    try {
      const textPath = join(this.transcriptionsDir, `${transcriptionId}.txt`);
      const segmentsPath = join(this.transcriptionsDir, `${transcriptionId}_segments.json`);
      
      await Promise.allSettled([
        fs.unlink(textPath),
        fs.unlink(segmentsPath)
      ]);
    } catch {
      // Игнорируем ошибки при удалении файлов
    }
  }
}
