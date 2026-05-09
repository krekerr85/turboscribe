import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class SearchTranscriptionsDto {
  @ApiProperty({
    description: 'Поисковый запрос (по тексту транскрибации или имени файла)',
    example: 'интервью',
    required: false,
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: 'Фильтр по статусу',
    example: 'completed',
    enum: ['processing', 'completed', 'failed', 'queued'],
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({
    description: 'Фильтр по модели Whisper',
    example: 'turbo',
    enum: ['tiny', 'base', 'small', 'medium', 'large', 'turbo'],
    required: false,
  })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiProperty({
    description: 'Фильтр по языку',
    example: 'ru',
    required: false,
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiProperty({
    description: 'Номер страницы',
    example: 1,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: 'Количество элементов на странице',
    example: 20,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class SearchTranscriptionsResponseDto {
  @ApiProperty({
    description: 'Список транскрибаций',
    type: [Object],
  })
  data: any[];

  @ApiProperty({
    description: 'Общее количество записей',
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Текущая страница',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Количество элементов на странице',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Общее количество страниц',
    example: 8,
  })
  totalPages: number;
}
