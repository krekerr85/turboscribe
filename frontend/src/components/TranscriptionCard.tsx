import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
} from '@mui/material';
import {
  ContentCopy,
  Download,
  ExpandMore,
  Delete,
} from '@mui/icons-material';
import { TranscriptionResult, getStatusText } from '../services/api';
import TranscriptionTextModal from './TranscriptionTextModal';

interface TranscriptionCardProps {
  transcription: TranscriptionResult;
  onDeleteTranscription: (transcription: TranscriptionResult) => void;
  onShowDetails: (transcription: TranscriptionResult) => void;
  copyToClipboard: (text: string) => void;
  downloadText: (text: string, filename: string) => void;
}

const TranscriptionCard: React.FC<TranscriptionCardProps> = ({
  transcription,
  onDeleteTranscription,
  onShowDetails,
  copyToClipboard,
  downloadText,
}) => {
  const [textModalOpen, setTextModalOpen] = useState(false);
  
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

  const renderTextWithLimit = (text: string) => {
    if (!text) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          Текст недоступен
        </Typography>
      );
    }
    
    const shouldTruncate = text.length > 300;
    
    if (!shouldTruncate) {
      return (
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
          {text}
        </Typography>
      );
    }

    return (
      <Box>
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
          {text.substring(0, 300)}...
        </Typography>
        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ExpandMore />}
            onClick={() => setTextModalOpen(true)}
            sx={{ 
              borderColor: '#3b82f6',
              color: '#3b82f6',
              '&:hover': {
                borderColor: '#2563eb',
                backgroundColor: '#eff6ff'
              }
            }}
          >
            Показать полностью
          </Button>
        </Box>
      </Box>
    );
  };

  return (
    <>
      <Card sx={{ 
        mb: 3, 
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        border: '1px solid #e5e7eb',
        background: '#ffffff',
        '&:hover': {
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
          border: '1px solid #d1d5db'
        },
        transition: 'all 0.2s ease'
      }}>
      <CardContent sx={{ p: 3 }}>
        {/* Заголовок с названием файла и датой */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 500,
                color: '#374151',
                cursor: 'pointer',
                transition: 'color 0.2s ease',
                userSelect: 'none',
                '&:hover': {
                  color: '#1f2937'
                }
              }}
              onClick={() => onShowDetails(transcription)}
              title="Показать все параметры транскрибации"
            >
              {transcription.audioFile?.originalName || 'Неизвестный файл'}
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
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            {transcription.status === 'completed' && (
              <>
                <IconButton
                  onClick={() => copyToClipboard(transcription.text)}
                  title="Скопировать текст"
                  sx={{ 
                    color: '#6b7280',
                    '&:hover': { backgroundColor: '#f3f4f6', color: '#374151' }
                  }}
                >
                  <ContentCopy />
                </IconButton>
                <IconButton
                  onClick={() => downloadText(transcription.text, transcription.audioFile?.originalName || 'transcript')}
                  title="Скачать как TXT"
                  sx={{ 
                    color: '#6b7280',
                    '&:hover': { backgroundColor: '#f3f4f6', color: '#374151' }
                  }}
                >
                  <Download />
                </IconButton>
              </>
            )}
            <IconButton
              onClick={() => onDeleteTranscription(transcription)}
              title="Удалить транскрибацию"
              sx={{ 
                color: '#ef4444',
                '&:hover': { backgroundColor: '#fef2f2', color: '#dc2626' }
              }}
            >
              <Delete />
            </IconButton>
          </Box>
        </Box>

        {/* Описание */}
        {transcription.description && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ 
              color: '#6b7280', 
              fontStyle: 'italic',
              fontSize: '0.875rem',
              lineHeight: 1.5
            }}>
              {transcription.description}
            </Typography>
          </Box>
        )}

        {/* Статус и Время обработки - компактные */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2, alignItems: 'flex-start' }}>
          {/* Статус */}
          <Box sx={{ 
            px: 2,
            py: 1,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderLeft: `4px solid ${getStatusColor(transcription.status)}`,
            borderRadius: 1,
            color: '#374151',
            width: '180px',
            textAlign: 'center'
          }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
              Статус
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
              {getStatusText(transcription.status)}
            </Typography>
          </Box>

          {/* Время обработки */}
          <Box sx={{ 
            px: 2,
            py: 1,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderLeft: '4px solid #f59e0b',
            borderRadius: 1,
            color: '#374151',
            width: '180px',
            textAlign: 'center'
          }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
              Время обработки
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
              {transcription.processingTime ? `${transcription.processingTime.toFixed(1)}с` : '—'}
            </Typography>
          </Box>
        </Box>

        {/* Модель и Язык */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          {/* Модель */}
          <Box sx={{ 
            px: 2,
            py: 1,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderLeft: '4px solid #8b5cf6',
            borderRadius: 1,
            color: '#374151',
            minWidth: '100px',
            textAlign: 'center'
          }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
              Модель
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
              {transcription.model}
            </Typography>
          </Box>

          {/* Язык */}
          <Box sx={{ 
            px: 2,
            py: 1,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderLeft: '4px solid #06b6d4',
            borderRadius: 1,
            color: '#374151',
            minWidth: '100px',
            textAlign: 'center'
          }}>
            <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5, fontSize: '0.75rem' }}>
              Язык
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
              {transcription.language}
            </Typography>
          </Box>
        </Box>
        
        {transcription.status === 'processing' && transcription.progress !== undefined && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Прогресс: {transcription.progress}%
            </Typography>
            <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1, overflow: 'hidden' }}>
              <Box
                sx={{
                  width: `${transcription.progress}%`,
                  height: 8,
                  bgcolor: 'primary.main',
                  transition: 'width 0.3s ease',
                }}
              />
            </Box>
          </Box>
        )}

        {transcription.status === 'completed' && (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#374151' }}>
              Результат транскрибации:
            </Typography>
            <Box sx={{ 
              mb: 2, 
              p: 3,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderLeft: '4px solid #10b981',
              borderRadius: 1,
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              {renderTextWithLimit(transcription.text)}
            </Box>

            {transcription.segments && transcription.segments.length > 0 && (
              <Accordion sx={{ 
                border: '1px solid #e2e8f0',
                borderRadius: 1,
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                '&:before': { display: 'none' }
              }}>
                <AccordionSummary 
                  expandIcon={<ExpandMore />}
                  sx={{ 
                    background: '#f1f5f9',
                    borderRadius: 1,
                    '&:hover': { background: '#e2e8f0' }
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#374151' }}>
                    Детальные сегменты с временными метками ({transcription.segments.length})
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 2 }}>
                  <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {transcription.segments.map((segment: any, index: number) => (
                      <Box key={index} sx={{ 
                        mb: 1, 
                        p: 2, 
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderLeft: '3px solid #3b82f6',
                        borderRadius: 1,
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                      }}>
                        <Typography variant="caption" sx={{ 
                          color: '#6b7280', 
                          fontWeight: 500,
                          fontSize: '0.75rem'
                        }}>
                          {segment.start?.toFixed(2)}с - {segment.end?.toFixed(2)}с
                        </Typography>
                        <Typography variant="body2" sx={{ 
                          mt: 0.5, 
                          color: '#374151',
                          lineHeight: 1.5
                        }}>
                          {segment.text}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}
          </Box>
        )}

        {transcription.status === 'failed' && transcription.errorMessage && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Ошибка: {transcription.errorMessage}
          </Alert>
        )}
      </CardContent>
    </Card>

    {/* Модальное окно с полным текстом */}
    <TranscriptionTextModal
      open={textModalOpen}
      onClose={() => setTextModalOpen(false)}
      text={transcription.text || ''}
      fileName={transcription.audioFile?.originalName || 'transcript'}
      onCopy={copyToClipboard}
      onDownload={downloadText}
    />
    </>
  );
};

export default TranscriptionCard;
