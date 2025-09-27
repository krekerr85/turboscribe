import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Slider,
  FormControlLabel,
  Switch,
  Divider,
} from '@mui/material';
import toast from 'react-hot-toast';

import FileUpload from '../components/FileUpload';
import { AudioFile as AudioFileType, transcriptionApi } from '../services/api';
import { websocketService } from '../services/websocket';

const HomePage: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<AudioFileType | null>(null);
  const [transcriptionDialog, setTranscriptionDialog] = useState(false);
  const [selectedModel, setSelectedModel] = useState('turbo');
  const [selectedLanguage, setSelectedLanguage] = useState('ru');
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  // Дополнительные параметры транскрибации
  const [description, setDescription] = useState('');
  const [initialPrompt, setInitialPrompt] = useState('Это аудиозапись на русском языке, с терминами из программирования. Пожалуйста, транскрибируй текст точно и аккуратно.');
  const [temperature, setTemperature] = useState(0.2);
  const [compressionRatioThreshold, setCompressionRatioThreshold] = useState(2.6);
  const [logprobThreshold, setLogprobThreshold] = useState(-1.0);
  const [noSpeechThreshold, setNoSpeechThreshold] = useState(0.4);
  const [conditionOnPreviousText, setConditionOnPreviousText] = useState(false);
  const [resetUploadTrigger, setResetUploadTrigger] = useState(false);

  // Подключаемся к WebSocket при загрузке страницы
  useEffect(() => {
    websocketService.connect();
  }, []);

  const handleUploadSuccess = (file: AudioFileType) => {
    setUploadedFile(file);
  };

  const handleTranscribeClick = (_file: AudioFileType) => {
    setTranscriptionDialog(true);
  };

  const resetUploadState = () => {
    setUploadedFile(null);
    setResetUploadTrigger(prev => !prev); // Переключаем триггер для сброса FileUpload
  };

  const startTranscription = async () => {
    if (!uploadedFile) return;

    setIsTranscribing(true);
    try {
      const transcriptionData = {
        audioFileId: uploadedFile.id,
        language: selectedLanguage,
        model: selectedModel,
        description: description.trim() || undefined,
        initial_prompt: initialPrompt.trim() || undefined,
        temperature,
        compression_ratio_threshold: compressionRatioThreshold,
        logprob_threshold: logprobThreshold,
        no_speech_threshold: noSpeechThreshold,
        condition_on_previous_text: conditionOnPreviousText,
      };
      
      console.log('Sending transcription data:', transcriptionData);
      const result = await transcriptionApi.startTranscription(transcriptionData);
      
      // Присоединяемся к WebSocket комнате для отслеживания прогресса
      if (result && result.id) {
        websocketService.joinTranscriptionRoom(result.id);
      }
      
      setTranscriptionDialog(false);
      setIsTranscribing(false);
      resetUploadState(); // Сбрасываем состояние загрузки
      toast.success('Транскрибация запущена! Перейдите на страницу "Транскрибации" для отслеживания прогресса');
      
    } catch (error: any) {
      toast.error(`Ошибка запуска транскрибации: ${error.response?.data?.message || error.message}`);
      setIsTranscribing(false);
    }
  };

  return (
    <Box>
      <FileUpload 
        onUploadSuccess={handleUploadSuccess} 
        onTranscribeClick={handleTranscribeClick}
        resetTrigger={resetUploadTrigger}
      />
      

      {/* Transcription Settings Dialog */}
      <Dialog open={transcriptionDialog} onClose={() => setTranscriptionDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Настройки транскрибации
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
            {/* Основные настройки */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Основные настройки</Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Модель Whisper</InputLabel>
                  <Select
                    value={selectedModel}
                    label="Модель Whisper"
                    onChange={(e: any) => setSelectedModel(e.target.value)}
                  >
                    <MenuItem value="large">Large (максимальное качество)</MenuItem>
                    <MenuItem value="turbo">Turbo (быстрое качество)</MenuItem>
                    <MenuItem value="medium">Medium (хорошее качество)</MenuItem>
                    <MenuItem value="small">Small (быстрое качество)</MenuItem>
                  </Select>
                </FormControl>

                <FormControl fullWidth>
                  <InputLabel>Язык</InputLabel>
                  <Select
                    value={selectedLanguage}
                    label="Язык"
                    onChange={(e: any) => setSelectedLanguage(e.target.value)}
                  >
                    <MenuItem value="ru">Русский</MenuItem>
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="auto">Автоопределение</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

            <Divider />

            {/* Описание и промт */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Описание и контекст</Typography>
              <TextField
                fullWidth
                label="Описание транскрибации"
                placeholder="Краткое описание для идентификации этой транскрибации"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                rows={2}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Начальный промт"
                placeholder="Текст, который поможет модели лучше понять контекст (например, имена, термины)"
                value={initialPrompt}
                onChange={(e) => setInitialPrompt(e.target.value)}
                multiline
                rows={3}
              />
            </Box>

            <Divider />

            {/* Продвинутые настройки */}
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>Продвинутые настройки</Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>
                  Температура: {temperature}
                </Typography>
                <Slider
                  value={temperature}
                  onChange={(_, value) => setTemperature(value as number)}
                  min={0}
                  max={1}
                  step={0.1}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 0.2, label: '0.2' },
                    { value: 1, label: '1' },
                  ]}
                />
                <Typography variant="caption" color="text.secondary">
                  Контролирует случайность. 0 = детерминированно, 1 = очень случайно
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>
                  Порог сжатия: {compressionRatioThreshold}
                </Typography>
                <Slider
                  value={compressionRatioThreshold}
                  onChange={(_, value) => setCompressionRatioThreshold(value as number)}
                  min={1.0}
                  max={4.0}
                  step={0.1}
                  marks={[
                    { value: 1.0, label: '1.0' },
                    { value: 2.6, label: '2.6' },
                    { value: 4.0, label: '4.0' },
                  ]}
                />
                <Typography variant="caption" color="text.secondary">
                  Порог для обнаружения повторяющегося текста
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>
                  Порог вероятности: {logprobThreshold}
                </Typography>
                <Slider
                  value={logprobThreshold}
                  onChange={(_, value) => setLogprobThreshold(value as number)}
                  min={-2.0}
                  max={0}
                  step={0.1}
                  marks={[
                    { value: -2.0, label: '-2.0' },
                    { value: -1.0, label: '-1.0' },
                    { value: 0, label: '0' },
                  ]}
                />
                <Typography variant="caption" color="text.secondary">
                  Минимальная средняя логарифмическая вероятность токенов
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>
                  Порог отсутствия речи: {noSpeechThreshold}
                </Typography>
                <Slider
                  value={noSpeechThreshold}
                  onChange={(_, value) => setNoSpeechThreshold(value as number)}
                  min={0}
                  max={1}
                  step={0.1}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 0.4, label: '0.4' },
                    { value: 1, label: '1' },
                  ]}
                />
                <Typography variant="caption" color="text.secondary">
                  Порог для определения отсутствия речи в сегменте
                </Typography>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={conditionOnPreviousText}
                    onChange={(e) => setConditionOnPreviousText(e.target.checked)}
                  />
                }
                label="Учитывать предыдущий текст"
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Если включено, модель будет учитывать предыдущий текст при генерации следующего сегмента
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTranscriptionDialog(false)}>
            Отмена
          </Button>
          <Button 
            onClick={startTranscription} 
            variant="contained"
            disabled={isTranscribing}
            size="large"
          >
            {isTranscribing ? 'Запуск...' : 'Начать транскрибацию'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HomePage;