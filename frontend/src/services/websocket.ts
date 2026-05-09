import { io, Socket } from 'socket.io-client';
import { TranscriptionResult } from './api';

export interface ProgressUpdate {
  transcriptionId: string;
  progress: number;
  status?: string;
  timestamp: string;
}

export interface TranscriptionComplete {
  transcriptionId: string;
  result: TranscriptionResult;
  timestamp: string;
}

export interface TranscriptionError {
  transcriptionId: string;
  error: string;
  timestamp: string;
}

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect() {
    if (this.socket?.connected) {
      return;
    }

    const API_BASE_URL = process.env.REACT_APP_WS_URL || window.location.origin;
    this.socket = io(API_BASE_URL, {
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected:', this.socket?.id || 'ID not available');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    // Слушаем обновления прогресса
    this.socket.on('progress_update', (data: ProgressUpdate) => {
      console.log('WebSocket received progress_update:', data);
      this.emit('progress_update', data);
    });

    // Слушаем завершение транскрибации
    this.socket.on('transcription_complete', (data: TranscriptionComplete) => {
      this.emit('transcription_complete', data);
    });

    // Слушаем ошибки транскрибации
    this.socket.on('transcription_error', (data: TranscriptionError) => {
      this.emit('transcription_error', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinTranscriptionRoom(transcriptionId: string) {
    if (this.socket?.connected) {
      this.socket.emit('join_transcription', { transcriptionId });
    }
  }

  leaveTranscriptionRoom(transcriptionId: string) {
    if (this.socket?.connected) {
      this.socket.emit('leave_transcription', { transcriptionId });
    }
  }

  // Подписка на события
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  // Отписка от событий
  off(event: string, callback: Function) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  // Отправка событий
  private emit(event: string, data: unknown) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const websocketService = new WebSocketService();
