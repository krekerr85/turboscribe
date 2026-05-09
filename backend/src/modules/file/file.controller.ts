import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UploadedFile,
  UseInterceptors,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileService } from './file.service';
import { AudioFile } from './entities/audio-file.entity';

@ApiTags('files')
@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Загрузить аудиофайл' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<AudioFile> {
    console.log('Controller received file:', {
      exists: !!file,
      originalname: file?.originalname,
      filename: file?.filename,
      path: file?.path,
      destination: file?.destination,
      mimetype: file?.mimetype,
      size: file?.size,
      hasBuffer: !!file?.buffer,
      bufferSize: file?.buffer?.length
    });

    if (!file) {
      console.error('No file received in controller');
      throw new HttpException(
        'Файл не был загружен',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!file.buffer) {
      console.error('File buffer is empty');
      throw new HttpException(
        'Файл не содержит данных',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      console.log('Calling fileService.createAudioFile...');
      const result = await this.fileService.createAudioFile(file);
      console.log('File created successfully:', result.id);
      return result;
    } catch (error) {
      console.error('Error in uploadFile controller:', error);
      throw new HttpException(
        `Ошибка при сохранении файла: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @ApiOperation({ summary: 'Получить список всех аудиофайлов' })
  async findAll(): Promise<AudioFile[]> {
    return this.fileService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить информацию об аудиофайле' })
  async findOne(@Param('id') id: string): Promise<AudioFile> {
    return this.fileService.findById(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить аудиофайл' })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.fileService.deleteFile(id);
    return { message: 'Файл успешно удален' };
  }
}
