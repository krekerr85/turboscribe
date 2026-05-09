import { IsUUID, IsOptional, IsString, IsIn, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TranscribeDto {
  @ApiProperty({
    description: 'ID аудиофайла для транскрибации',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  audioFileId: string;

  @ApiProperty({
    description: 'Язык аудио',
    example: 'ru',
    required: false,
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({
    description: 'Модель Whisper для использования',
    example: 'turbo',
    enum: ['tiny', 'base', 'small', 'medium', 'large', 'turbo'],
    required: false,
  })
  @IsOptional()
  @IsIn(['tiny', 'base', 'small', 'medium', 'large', 'turbo'])
  model?: string;

  @ApiProperty({
    description: 'Описание транскрибации',
    example: 'Интервью с экспертом',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Начальный промт для улучшения качества транскрибации',
    example: 'Это интервью с экспертом по машинному обучению',
    required: false,
  })
  @IsOptional()
  @IsString()
  initial_prompt?: string;

  @ApiProperty({
    description: 'Температура для контроля случайности (0-1)',
    example: 0.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({
    description: 'Порог сжатия для обнаружения повторяющегося текста',
    example: 2.4,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  compression_ratio_threshold?: number;

  @ApiProperty({
    description: 'Минимальная средняя логарифмическая вероятность токенов',
    example: -1.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  logprob_threshold?: number;

  @ApiProperty({
    description: 'Порог для определения отсутствия речи в сегменте',
    example: 0.6,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  no_speech_threshold?: number;

  @ApiProperty({
    description: 'Учитывать предыдущий текст при генерации следующего сегмента',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  condition_on_previous_text?: boolean;
}

export class TranscriptionResponseDto {
  @ApiProperty({
    description: 'ID результата транскрибации',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Транскрибированный текст',
    example: 'Привет, это тестовая запись для транскрибации.',
  })
  text: string;

  @ApiProperty({
    description: 'Определенный язык',
    example: 'ru',
  })
  language: string;

  @ApiProperty({
    description: 'Использованная модель',
    example: 'large',
  })
  model: string;

  @ApiProperty({
    description: 'Статус обработки',
    example: 'completed',
    enum: ['processing', 'completed', 'failed'],
  })
  status: string;

  @ApiProperty({
    description: 'Детализированные сегменты с временными метками',
    required: false,
  })
  segments?: any[];
}
