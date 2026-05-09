import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
} from '@mui/material';
import { SearchTranscriptionsParams } from '../services/api';

interface TranscriptionFiltersProps {
  currentParams: SearchTranscriptionsParams;
  onFilterChange: (filter: keyof SearchTranscriptionsParams, value: string | number | undefined) => void;
  onClearFilters: () => void;
}

const TranscriptionFilters: React.FC<TranscriptionFiltersProps> = ({
  currentParams,
  onFilterChange,
  onClearFilters,
}) => {
  return (
    <Box sx={{ mb: 4 }}>
      {/* Поиск и фильтры в одной строке */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          placeholder="Поиск по тексту транскрибации..."
          value={currentParams.search || ''}
          onChange={(e) => onFilterChange('search', e.target.value || undefined)}
          size="small"
          sx={{ 
            flexGrow: 1,
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#ffffff',
              '& fieldset': {
                borderColor: '#d1d5db',
              },
              '&:hover fieldset': {
                borderColor: '#9ca3af',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#3b82f6',
              },
            }
          }}
        />
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Статус</InputLabel>
          <Select
            value={currentParams.status || ''}
            label="Статус"
            onChange={(e: any) => onFilterChange('status', e.target.value || undefined)}
            sx={{ backgroundColor: '#ffffff' }}
          >
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="completed">Завершено</MenuItem>
            <MenuItem value="processing">Обрабатывается</MenuItem>
            <MenuItem value="failed">Ошибка</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Модель</InputLabel>
          <Select
            value={currentParams.model || ''}
            label="Модель"
            onChange={(e: any) => onFilterChange('model', e.target.value || undefined)}
            sx={{ backgroundColor: '#ffffff' }}
          >
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="tiny">Tiny</MenuItem>
            <MenuItem value="base">Base</MenuItem>
            <MenuItem value="small">Small</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="large">Large</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Язык</InputLabel>
          <Select
            value={currentParams.language || ''}
            label="Язык"
            onChange={(e: any) => onFilterChange('language', e.target.value || undefined)}
            sx={{ backgroundColor: '#ffffff' }}
          >
            <MenuItem value="">Все</MenuItem>
            <MenuItem value="ru">Русский</MenuItem>
            <MenuItem value="en">Английский</MenuItem>
            <MenuItem value="auto">Авто</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant="outlined"
          onClick={onClearFilters}
          size="small"
          sx={{ 
            flexShrink: 0,
            borderColor: '#d1d5db',
            color: '#6b7280',
            '&:hover': {
              borderColor: '#9ca3af',
              backgroundColor: '#f9fafb'
            }
          }}
        >
          Очистить
        </Button>
      </Box>
    </Box>
  );
};

export default TranscriptionFilters;
