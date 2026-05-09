import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TranscriptionService } from './transcription.service';
import { TranscribeDto, TranscriptionResponseDto } from './dto/transcribe.dto';
import { TranscriptionResult } from './entities/transcription-result.entity';

@ApiTags('transcription')
@Controller('transcription')
export class TranscriptionController {
  constructor(
    private readonly transcriptionService: TranscriptionService,
  ) {}

  @Post('start')
  @ApiOperation({ summary: 'Запустить транскрибацию аудиофайла' })
  @ApiResponse({
    status: 201,
    description: 'Транскрибация запущена',
    type: TranscriptionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Неверный запрос' })
  @ApiResponse({ status: 404, description: 'Аудиофайл не найден' })
  async startTranscription(
    @Body() transcribeDto: TranscribeDto,
  ): Promise<TranscriptionResult> {
    try {
      // Логируем входящие данные на уровне контроллера
      console.log('Controller received transcribeDto:', JSON.stringify(transcribeDto, null, 2));
      return await this.transcriptionService.startTranscription(transcribeDto);
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw new HttpException(
        `Ошибка при запуске транскрибации: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @ApiOperation({ summary: 'Получить все результаты транскрибации' })
  @ApiResponse({
    status: 200,
    description: 'Список всех транскрибаций',
    type: [TranscriptionResponseDto],
  })
  async getAllTranscriptions(): Promise<TranscriptionResult[]> {
    return this.transcriptionService.getAllTranscriptions();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить результат транскрибации по ID' })
  @ApiResponse({
    status: 200,
    description: 'Результат транскрибации',
    type: TranscriptionResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Транскрибация не найдена' })
  async getTranscriptionResult(
    @Param('id') id: string,
  ): Promise<TranscriptionResult> {
    return this.transcriptionService.getTranscriptionResult(id);
  }


  @Delete(':id')
  @ApiOperation({ summary: 'Удалить транскрипцию по ID' })
  @ApiResponse({
    status: 200,
    description: 'Транскрипция удалена',
  })
  @ApiResponse({ status: 404, description: 'Транскрипция не найдена' })
  async deleteTranscription(@Param('id') id: string): Promise<void> {
    try {
      await this.transcriptionService.deleteTranscription(id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
      throw new HttpException(
        `Ошибка при удалении транскрипции: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
