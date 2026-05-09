import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Pagination } from '@mui/material';
import toast from 'react-hot-toast';

import {
  transcriptionApi,
  TranscriptionResult,
  SearchTranscriptionsParams,
} from '../services/api';
import { websocketService, ProgressUpdate, TranscriptionComplete, TranscriptionError } from '../services/websocket';

// Компоненты
import TranscriptionCard from '../components/TranscriptionCard';
import TranscriptionFilters from '../components/TranscriptionFilters';
import TranscriptionDetailsModal from '../components/TranscriptionDetailsModal';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import LoadingSkeletons from '../components/LoadingSkeletons';

const TranscriptionsPage = () => {
  // CSS анимация для fadeInUp
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Состояние
  const [transcriptions, setTranscriptions] = useState<TranscriptionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTranscription, setSelectedTranscription] = useState<TranscriptionResult | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; transcription: TranscriptionResult | null }>({
    open: false,
    transcription: null
  });
  
  // Состояние для поиска и фильтров
  const [currentParams, setCurrentParams] = useState<SearchTranscriptionsParams>({
    page: 1,
    limit: 10,
  });
  const [totalPages, setTotalPages] = useState(0);

  // Загрузка транскрипций
  const loadTranscriptions = useCallback(async (params: SearchTranscriptionsParams) => {
    try {
      setLoading(true);
      const transcriptions: TranscriptionResult[] = await transcriptionApi.getTranscriptions(params);
      setTranscriptions(transcriptions);
      
      // Подписываемся на WebSocket комнаты для активных транскрипций
      transcriptions.forEach(transcription => {
        if (transcription.status === 'processing' || transcription.status === 'queued') {
          websocketService.joinTranscriptionRoom(transcription.id);
        }
      });
      
      // Пока что устанавливаем фиксированные значения для пагинации
      // TODO: Обновить API для возврата полной информации о пагинации
      setTotalPages(1);
    } catch (error: any) {
      toast.error(`Ошибка загрузки транскрипций: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Загрузка при изменении параметров
  useEffect(() => {
    loadTranscriptions(currentParams);
  }, [currentParams, loadTranscriptions]);

  // WebSocket обработчики
  useEffect(() => {
    // Подключаемся к WebSocket
    websocketService.connect();

    const handleProgressUpdate = (data: ProgressUpdate) => {
      console.log('Progress update received:', data);
      // Обновляем транскрипцию в списке
      setTranscriptions(prev => prev.map(t => 
        t.id === data.transcriptionId 
          ? { ...t, progress: data.progress, status: data.status as any }
          : t
      ));
    };

    const handleTranscriptionComplete = (data: TranscriptionComplete) => {
      console.log('Transcription complete received:', data);
      setTranscriptions(prev => prev.map(t => 
        t.id === data.transcriptionId 
          ? { 
              ...t, 
              ...data.result, 
              status: 'completed', 
              progress: 100,
              processingTime: data.result.processingTime || t.processingTime
            }
          : t
      ));
    };

    const handleTranscriptionError = (data: TranscriptionError) => {
      console.log('Transcription error received:', data);
      setTranscriptions(prev => prev.map(t => 
        t.id === data.transcriptionId 
          ? { ...t, status: 'failed', errorMessage: data.error }
          : t
      ));
    };

    // Подписываемся на события
    websocketService.on('progress_update', handleProgressUpdate);
    websocketService.on('transcription_complete', handleTranscriptionComplete);
    websocketService.on('transcription_error', handleTranscriptionError);

    return () => {
      websocketService.off('progress_update', handleProgressUpdate);
      websocketService.off('transcription_complete', handleTranscriptionComplete);
      websocketService.off('transcription_error', handleTranscriptionError);
    };
  }, [loadTranscriptions]);

  // Обработчики
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Текст скопирован в буфер обмена');
  };

  const downloadText = (text: string, filename: string) => {
    const element = document.createElement('a');
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${filename}_transcript.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Файл загружен');
  };

  const handleDeleteClick = (transcription: TranscriptionResult) => {
    setDeleteModal({ open: true, transcription });
  };

  const confirmDelete = async () => {
    if (!deleteModal.transcription) return;

    try {
      await transcriptionApi.deleteTranscription(deleteModal.transcription.id);
      toast.success('Транскрипция удалена');
      loadTranscriptions(currentParams);
    } catch (error: any) {
      toast.error(`Ошибка удаления: ${error.response?.data?.message || error.message}`);
    }
  };


  const handleCloseModal = () => {
    setSelectedTranscription(null);
  };

  const handleFilterChange = useCallback((filter: keyof SearchTranscriptionsParams, value: string | number | undefined) => {
    const newParams = {
      ...currentParams,
      [filter]: value,
      page: 1, // Сбрасываем на первую страницу при изменении фильтров
    };
    setCurrentParams(newParams);
  }, [currentParams]);

  const clearFilters = useCallback(() => {
    const newParams = {
      page: 1,
      limit: 10,
    };
    setCurrentParams(newParams);
  }, []);

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setCurrentParams(prev => ({ ...prev, page }));
  };

  if (loading) {
    return <LoadingSkeletons />;
  }

  return (
    <Box>
      <TranscriptionFilters
        currentParams={currentParams}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
      />

      {transcriptions.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Транскрибации не найдены
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Попробуйте изменить параметры поиска
          </Typography>
        </Box>
      ) : (
        <Box>
          {transcriptions.map((transcription) => (
            <TranscriptionCard
              key={transcription.id}
              transcription={transcription}
              onDeleteTranscription={handleDeleteClick}
              onShowDetails={setSelectedTranscription}
              copyToClipboard={copyToClipboard}
              downloadText={downloadText}
            />
          ))}

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={currentParams.page || 1}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </Box>
      )}

      <TranscriptionDetailsModal
        open={!!selectedTranscription}
        onClose={handleCloseModal}
        transcription={selectedTranscription}
      />

      <DeleteConfirmationModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, transcription: null })}
        onConfirm={confirmDelete}
        title="Удалить транскрипцию"
        message="Вы уверены, что хотите удалить эту транскрипцию? Все данные будут безвозвратно потеряны."
        itemName={deleteModal.transcription?.audioFile?.originalName}
      />
    </Box>
  );
};

export default TranscriptionsPage;