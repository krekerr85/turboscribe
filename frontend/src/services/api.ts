import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Типы данных
export interface AudioFile {
  id: string;
  originalName: string;
  filename: string;
  filepath: string;
  mimetype: string;
  size: number;
  duration?: number;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  transcriptionResults: TranscriptionResult[];
  createdAt: string;
  updatedAt: string;
}

export interface TranscriptionSegment {
  id: number;
  start: number;
  end: number;
  text: string;
  tokens: number[];
  temperature: number;
  avg_logprob: number;
  compression_ratio: number;
  no_speech_prob: number;
}

export interface TranscriptionParams {
  temperature?: number;
  compression_ratio_threshold?: number;
  logprob_threshold?: number;
  no_speech_threshold?: number;
  condition_on_previous_text?: boolean;
  initial_prompt?: string;
}

export interface TranscriptionResult {
  id: string;
  text: string;
  language: string;
  model: string;
  confidence?: number;
  segments?: TranscriptionSegment[];
  processingTime?: number;
  progress?: number;
  estimatedTimeRemaining?: number;
  status: 'processing' | 'completed' | 'failed' | 'queued';
  errorMessage?: string;
  audioFileId: string;
  audioFile?: AudioFile;
  transcriptionParams?: TranscriptionParams;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TranscribeRequest {
  audioFileId: string;
  language?: string;
  model?: string;
  temperature?: number;
  compression_ratio_threshold?: number;
  logprob_threshold?: number;
  no_speech_threshold?: number;
  condition_on_previous_text?: boolean;
  initial_prompt?: string;
  description?: string;
}

export interface SearchTranscriptionsParams {
  search?: string;
  status?: string;
  model?: string;
  language?: string;
  page?: number;
  limit?: number;
}

export interface SearchTranscriptionsResponse {
  data: TranscriptionResult[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// API методы для файлов
export const fileApi = {
  uploadFile: async (file: File): Promise<AudioFile> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getFiles: async (): Promise<AudioFile[]> => {
    const response = await api.get('/files');
    return response.data;
  },

  getFile: async (id: string): Promise<AudioFile> => {
    const response = await api.get(`/files/${id}`);
    return response.data;
  },

  deleteFile: async (id: string): Promise<void> => {
    await api.delete(`/files/${id}`);
  },
};

// API методы для транскрибации
export const transcriptionApi = {
  startTranscription: async (data: TranscribeRequest): Promise<TranscriptionResult> => {
    const response = await api.post('/transcription/start', data);
    return response.data;
  },

  getTranscriptions: async (params?: SearchTranscriptionsParams): Promise<TranscriptionResult[]> => {
    const response = await api.get('/transcription', { params });
    return response.data;
  },

  getTranscription: async (id: string): Promise<TranscriptionResult> => {
    const response = await api.get(`/transcription/${id}`);
    return response.data;
  },

  getTranscriptionsByFile: async (audioFileId: string): Promise<TranscriptionResult[]> => {
    const response = await api.get(`/transcription/by-file/${audioFileId}`);
    return response.data;
  },

  getTranscriptionStatus: async (id: string): Promise<{ status: string; progress: number }> => {
    const response = await api.get(`/transcription/status/${id}`);
    return response.data;
  },

  deleteTranscription: async (id: string): Promise<void> => {
    await api.delete(`/transcription/${id}`);
  },
};

// Утилиты
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'uploaded':
      return 'info';
    case 'processing':
      return 'warning';
    case 'completed':
      return 'success';
    case 'failed':
      return 'error';
    case 'queued':
      return 'secondary';
    default:
      return 'default';
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case 'uploaded':
      return 'Загружен';
    case 'processing':
      return 'Обрабатывается';
    case 'completed':
      return 'Завершено';
    case 'failed':
      return 'Ошибка';
    case 'queued':
      return 'В очереди';
    default:
      return status;
  }
};
