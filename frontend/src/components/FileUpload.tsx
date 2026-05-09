import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  Alert,
  Button,
} from '@mui/material';
import {
  CloudUpload,
  AudioFile,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

import { fileApi, AudioFile as AudioFileType } from '../services/api';

interface FileUploadProps {
  onUploadSuccess?: (file: AudioFileType) => void;
  onTranscribeClick?: (file: AudioFileType) => void;
  resetTrigger?: boolean; // Триггер для сброса состояния
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess, onTranscribeClick, resetTrigger }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<AudioFileType | null>(null);

  // Сброс состояния при изменении resetTrigger
  React.useEffect(() => {
    if (resetTrigger) {
      setUploadedFile(null);
      setUploading(false);
      setUploadProgress(0);
    }
  }, [resetTrigger]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploading(true);
    setUploadProgress(0);

    try {
      // Симулируем прогресс загрузки
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const uploadedFile = await fileApi.uploadFile(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      toast.success(`Файл "${file.name}" успешно загружен!`);
      setUploadedFile(uploadedFile);
      onUploadSuccess?.(uploadedFile);
      
      // Сброс через небольшую задержку
      setTimeout(() => {
        setUploadProgress(0);
        setUploading(false);
      }, 1000);
      
    } catch (error: any) {
      setUploading(false);
      setUploadProgress(0);
      toast.error(`Ошибка загрузки: ${error.response?.data?.message || error.message}`);
    }
  }, [onUploadSuccess]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.ogg', '.flac', '.aac'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false,
    disabled: uploading, // Отключаем dropzone во время загрузки
  });

  // Если файл загружен, показываем кнопку транскрибации
  if (uploadedFile && !uploading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
          p: 4,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ width: '100%', maxWidth: 800 }}
        >
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              border: '2px solid',
              borderColor: 'primary.main',
              backgroundColor: 'primary.50',
            }}
          >
            <Box sx={{ mb: 4 }}>
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <AudioFile
                  sx={{
                    fontSize: 80,
                    color: 'primary.main',
                  }}
                />
              </motion.div>
            </Box>

            <Typography variant="h4" sx={{ mb: 2, fontWeight: 300, color: 'primary.main' }}>
              Файл загружен!
            </Typography>
            
            <Typography variant="h6" sx={{ mb: 4, fontWeight: 400 }}>
              {uploadedFile.originalName}
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={() => onTranscribeClick?.(uploadedFile)}
              sx={{
                py: 2,
                px: 6,
                fontSize: '1.2rem',
                fontWeight: 600,
                borderRadius: 2,
                boxShadow: 3,
                '&:hover': {
                  boxShadow: 6,
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
                mb: 2,
              }}
            >
              Транскрибировать
            </Button>

            <Button
              variant="outlined"
              size="medium"
              onClick={() => setUploadedFile(null)}
              sx={{
                py: 1,
                px: 4,
                fontSize: '1rem',
                fontWeight: 500,
                borderRadius: 2,
                '&:hover': {
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Загрузить другой файл
            </Button>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
              Нажмите кнопку выше, чтобы начать транскрибацию
            </Typography>
          </Paper>
        </motion.div>
      </Box>
    );
  }

  // Показываем окно загрузки
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        p: 4,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ width: '100%', maxWidth: 800 }}
      >
        <Paper
          {...getRootProps()}
          sx={{
            p: 6,
            textAlign: 'center',
            cursor: uploading ? 'default' : 'pointer',
            border: '2px dashed',
            borderColor: isDragActive
              ? 'primary.main'
              : isDragReject
              ? 'error.main'
              : 'grey.300',
            backgroundColor: isDragActive
              ? 'primary.50'
              : isDragReject
              ? 'error.50'
              : 'background.paper',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: uploading ? 'grey.300' : 'primary.main',
              backgroundColor: uploading ? 'background.paper' : 'primary.50',
            },
          }}
        >
          <input {...getInputProps()} />
          
          <Box sx={{ mb: 2 }}>
            {isDragReject ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Неподдерживаемый формат файла
              </Alert>
            ) : null}
            
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <CloudUpload
                  sx={{
                    fontSize: 80,
                    color: isDragActive ? 'primary.main' : 'grey.400',
                  }}
                />
              </motion.div>
            </Box>
          </Box>

          {uploading ? (
            <Box sx={{ minHeight: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Загрузка файла... {uploadProgress}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{ mb: 2 }}
              />
            </Box>
          ) : (
            <Box>
              <Typography variant="h4" sx={{ mb: 2, fontWeight: 300 }}>
                {isDragActive
                  ? 'Отпустите аудиофайл здесь'
                  : 'Перетащите аудиофайл сюда'}
              </Typography>
              <Typography variant="h6" color="text.secondary" sx={{ mb: 3, fontWeight: 300 }}>
                или нажмите для выбора файла
              </Typography>
              <Button
                variant="outlined"
                size="large"
                disabled={uploading}
                sx={{ mb: 4 }}
              >
                Выбрать файл
              </Button>
            </Box>
          )}

          <Box sx={{ mt: 4, display: 'flex', justify: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AudioFile sx={{ fontSize: 32, color: 'text.secondary' }} />
              <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 300 }}>
                MP3, WAV, OGG, FLAC, AAC
              </Typography>
            </Box>
          </Box>

          <Typography variant="h6" color="text.secondary" sx={{ mt: 2, display: 'block', fontWeight: 300 }}>
            Максимальный размер файла: 100 МБ
          </Typography>
        </Paper>
      </motion.div>
    </Box>
  );
};

export default FileUpload;
