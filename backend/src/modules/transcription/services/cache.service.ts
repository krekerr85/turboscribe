import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

export interface TranscriptionCacheData {
  id: string;
  text: string;
  language: string;
  model: string;
  confidence?: number;
  segments?: any[];
  processingTime?: number;
  progress: number;
  estimatedTimeRemaining?: number;
  status: 'processing' | 'completed' | 'failed' | 'queued';
  errorMessage?: string;
  audioFileId: string;
  audioFile?: any;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async setTranscription(transcriptionId: string, data: TranscriptionCacheData, ttl: number = 3600): Promise<void> {
    const key = `transcription:${transcriptionId}`;
    await this.cacheManager.set(key, data, ttl);
  }

  async getTranscription(transcriptionId: string): Promise<TranscriptionCacheData | null> {
    const key = `transcription:${transcriptionId}`;
    return await this.cacheManager.get<TranscriptionCacheData>(key);
  }

  async updateTranscriptionProgress(transcriptionId: string, progress: number, status: string): Promise<void> {
    const key = `transcription:${transcriptionId}`;
    const existing = await this.cacheManager.get<TranscriptionCacheData>(key);
    if (existing) {
      existing.progress = progress;
      existing.status = status as any;
      existing.updatedAt = new Date().toISOString();
      await this.cacheManager.set(key, existing, 3600);
    }
  }

  async deleteTranscription(transcriptionId: string): Promise<void> {
    const key = `transcription:${transcriptionId}`;
    await this.cacheManager.del(key);
  }

  async setTranscriptionsList(key: string, data: any[], ttl: number = 300): Promise<void> {
    await this.cacheManager.set(key, data, ttl);
  }

  async getTranscriptionsList(key: string): Promise<any[] | null> {
    return await this.cacheManager.get<any[]>(key);
  }

  async invalidateTranscriptionsList(): Promise<void> {
    // Удаляем все ключи списков транскрибаций
    const keys = await this.cacheManager.store.keys('transcriptions:*');
    if (keys.length > 0) {
      await Promise.all(keys.map(key => this.cacheManager.del(key)));
    }
  }
}
