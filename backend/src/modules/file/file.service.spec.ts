import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { FileService } from './file.service';
import { AudioFile } from './entities/audio-file.entity';

const mockRepository = () => ({
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
});

const mockConfigService = () => ({
  get: jest.fn(),
});

type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

describe('FileService', () => {
  let service: FileService;
  let repository: MockRepository<AudioFile>;
  let configService: Partial<ConfigService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FileService,
        {
          provide: getRepositoryToken(AudioFile),
          useFactory: mockRepository,
        },
        {
          provide: ConfigService,
          useFactory: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<FileService>(FileService);
    repository = module.get<MockRepository<AudioFile>>(getRepositoryToken(AudioFile));
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAudioFile', () => {
    it('should create and save an audio file', async () => {
      const mockFile = {
        originalname: 'test.mp3',
        filename: 'test-123.mp3',
        path: '/uploads/test-123.mp3',
        mimetype: 'audio/mpeg',
        size: 1024,
      } as Express.Multer.File;

      const expectedAudioFile = {
        id: '123',
        originalName: 'test.mp3',
        filename: 'test-123.mp3',
        filepath: '/uploads/test-123.mp3',
        mimetype: 'audio/mpeg',
        size: 1024,
        status: 'uploaded',
      };

      repository.save.mockResolvedValue(expectedAudioFile);

      const result = await service.createAudioFile(mockFile);

      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(expectedAudioFile);
    });
  });

  describe('findById', () => {
    it('should return an audio file by id', async () => {
      const audioFile = { id: '123', originalName: 'test.mp3' };
      repository.findOne.mockResolvedValue(audioFile);

      const result = await service.findById('123');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '123' },
        relations: ['transcriptionResults'],
      });
      expect(result).toEqual(audioFile);
    });

    it('should throw NotFoundException when file not found', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findById('999')).rejects.toThrow('Аудиофайл с ID 999 не найден');
    });
  });
});
