import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class TranscriptionGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, Socket>();

  handleConnection(client: Socket) {
    console.log(`WebSocket client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('join_transcription')
  handleJoinTranscription(
    @MessageBody() data: { transcriptionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { transcriptionId } = data;
    client.join(`transcription_${transcriptionId}`);
    console.log(`Client ${client.id} joined transcription room: ${transcriptionId}`);
  }

  @SubscribeMessage('leave_transcription')
  handleLeaveTranscription(
    @MessageBody() data: { transcriptionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { transcriptionId } = data;
    client.leave(`transcription_${transcriptionId}`);
    console.log(`Client ${client.id} left transcription room: ${transcriptionId}`);
  }

  // Метод для отправки обновлений прогресса
  emitProgressUpdate(transcriptionId: string, progress: number, status?: string) {
    console.log(`Emitting progress update: ${transcriptionId} - ${progress}% - ${status}`);
    this.server.to(`transcription_${transcriptionId}`).emit('progress_update', {
      transcriptionId,
      progress,
      status,
      timestamp: new Date().toISOString(),
    });
    
    // Также отправляем глобальное обновление для всех подключенных клиентов
    this.server.emit('progress_update', {
      transcriptionId,
      progress,
      status,
      timestamp: new Date().toISOString(),
    });
  }

  // Метод для отправки завершения транскрибации
  emitTranscriptionComplete(transcriptionId: string, result: any) {
    console.log(`Emitting transcription complete: ${transcriptionId}`);
    this.server.to(`transcription_${transcriptionId}`).emit('transcription_complete', {
      transcriptionId,
      result,
      timestamp: new Date().toISOString(),
    });
    
    // Также отправляем глобальное обновление для всех подключенных клиентов
    this.server.emit('transcription_complete', {
      transcriptionId,
      result,
      timestamp: new Date().toISOString(),
    });
  }

  // Метод для отправки ошибок
  emitTranscriptionError(transcriptionId: string, error: string) {
    console.log(`Emitting transcription error: ${transcriptionId} - ${error}`);
    this.server.to(`transcription_${transcriptionId}`).emit('transcription_error', {
      transcriptionId,
      error,
      timestamp: new Date().toISOString(),
    });
    
    // Также отправляем глобальное обновление для всех подключенных клиентов
    this.server.emit('transcription_error', {
      transcriptionId,
      error,
      timestamp: new Date().toISOString(),
    });
  }
}
