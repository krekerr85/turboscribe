import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Grid,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { TranscriptionResult } from '../services/api';

interface TranscriptionDetailsModalProps {
  open: boolean;
  onClose: () => void;
  transcription: TranscriptionResult | null;
}

const TranscriptionDetailsModal: React.FC<TranscriptionDetailsModalProps> = ({
  open,
  onClose,
  transcription,
}) => {
  if (!transcription) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#10b981'; // зеленый
      case 'processing':
        return '#f59e0b'; // оранжевый
      case 'failed':
        return '#ef4444'; // красный
      case 'queued':
        return '#6b7280'; // серый
      default:
        return '#3b82f6'; // синий по умолчанию
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      TransitionProps={{
        timeout: 0
      }}
      disableScrollLock={true}
      PaperProps={{
        sx: {
          borderRadius: 1,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          background: '#ffffff',
          border: '1px solid #e5e7eb',
        }
      }}
    >
      {/* Минималистичный заголовок */}
      <DialogTitle sx={{ 
        background: '#ffffff',
        color: '#111827',
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        py: 2,
        px: 3,
        borderBottom: '1px solid #f3f4f6'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 500, color: '#374151' }}>
            {transcription.audioFile?.originalName}
          </Typography>
          <Typography variant="body2" sx={{ color: '#6b7280', fontSize: '0.875rem' }}>
            {new Date(transcription.createdAt).toLocaleString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{ 
            color: '#6b7280',
            '&:hover': {
              backgroundColor: '#f9fafb',
              color: '#374151',
            }
          }}
          aria-label="закрыть"
        >
          <Close />
        </IconButton>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0, background: '#ffffff' }}>
        <Box sx={{ p: 3 }}>
          {/* Новая компоновка */}
          <Grid container spacing={2}>
            {/* Статус и Время обработки на одной линии */}
            <Grid item xs={12} md={6}>
              <Box sx={{ 
                p: 3, 
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 1,
                borderLeft: `4px solid ${getStatusColor(transcription.status)}`,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center'
              }}>
                <Typography variant="body2" sx={{ color: '#64748b', mb: 1, fontWeight: 500 }}>
                  Статус
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 600, color: '#1e293b' }}>
                  {transcription.status === 'completed' ? 'Завершено' : 
                   transcription.status === 'processing' ? 'Обрабатывается' :
                   transcription.status === 'failed' ? 'Ошибка' : 'В очереди'}
                </Typography>
              </Box>
            </Grid>
            
            {/* Время обработки */}
            <Grid item xs={12} md={6}>
              <Box sx={{ 
                p: 3, 
                background: '#fef3c7',
                border: '1px solid #fbbf24',
                borderRadius: 1,
                textAlign: 'center',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center'
              }}>
                <Typography variant="body2" sx={{ color: '#92400e', mb: 1 }}>
                  Время обработки
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#92400e' }}>
                  {transcription.processingTime ? `${transcription.processingTime}с` : '—'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
          
          {transcription.description && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                📝 <Typography component="span" sx={{ fontWeight: 'bold' }}>Описание:</Typography>
              </Typography>
              <Typography variant="body1" sx={{ 
                p: 2, 
                bgcolor: 'grey.50', 
                borderRadius: 1, 
                border: '1px solid',
                borderColor: 'grey.200',
                fontStyle: 'italic'
              }}>
                {transcription.description}
              </Typography>
            </Box>
          )}
          
          {/* Параметры модели - минималистичный дизайн */}
          {transcription.transcriptionParams && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" sx={{ 
                mb: 3, 
                fontWeight: 500, 
                color: '#374151',
                fontSize: '1.125rem'
              }}>
                Параметры модели
              </Typography>
              
              {/* Компактная сетка параметров */}
              <Grid container spacing={1}>
                {/* Модель */}
                <Grid item xs={6}>
                  <Box sx={{ 
                    p: 2, 
                    background: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 1,
                    textAlign: 'center',
                    minHeight: '80px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}>
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                      Модель
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                      {transcription.model}
                    </Typography>
                  </Box>
                </Grid>
                {/* Язык */}
                <Grid item xs={6}>
                  <Box sx={{ 
                    p: 2, 
                    background: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 1,
                    textAlign: 'center',
                    minHeight: '80px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}>
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                      Язык
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                      {transcription.language}
                    </Typography>
                  </Box>
                </Grid>
                {transcription.transcriptionParams.temperature !== undefined && (
                  <Grid item xs={6}>
                    <Box sx={{ 
                      p: 2, 
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: 1,
                      textAlign: 'center',
                      minHeight: '80px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                        Температура
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                        {transcription.transcriptionParams.temperature}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {transcription.transcriptionParams.compression_ratio_threshold !== undefined && (
                  <Grid item xs={6}>
                    <Box sx={{ 
                      p: 2, 
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: 1,
                      textAlign: 'center',
                      minHeight: '80px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                        Порог сжатия
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                        {transcription.transcriptionParams.compression_ratio_threshold}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {transcription.transcriptionParams.logprob_threshold !== undefined && (
                  <Grid item xs={6}>
                    <Box sx={{ 
                      p: 2, 
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: 1,
                      textAlign: 'center',
                      minHeight: '80px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                        Порог вероятности
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                        {transcription.transcriptionParams.logprob_threshold}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                {transcription.transcriptionParams.no_speech_threshold !== undefined && (
                  <Grid item xs={6}>
                    <Box sx={{ 
                      p: 2, 
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: 1,
                      textAlign: 'center',
                      minHeight: '80px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center'
                    }}>
                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
                        Порог отсутствия речи
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                        {transcription.transcriptionParams.no_speech_threshold}
                      </Typography>
                    </Box>
                  </Grid>
                )}
                <Grid item xs={12}>
                  <Box sx={{ 
                    p: 2, 
                    background: '#f9fafb',
                    border: '1px solid #d1d5db',
                    borderRadius: 1,
                    minHeight: '80px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}>
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontSize: '0.75rem' }}>
                      Начальный промт
                    </Typography>
                    <Typography variant="body1" sx={{ 
                      color: '#374151', 
                      fontStyle: 'italic',
                      fontSize: '0.875rem',
                      lineHeight: 1.4
                    }}>
                      "{transcription.transcriptionParams.initial_prompt || 'Не задан'}"
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
          
        </Box>
      </DialogContent>
      
    </Dialog>
  );
};

export default TranscriptionDetailsModal;
