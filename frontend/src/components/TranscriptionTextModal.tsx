import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Button,
} from '@mui/material';
import { Close, ContentCopy, Download } from '@mui/icons-material';

interface TranscriptionTextModalProps {
  open: boolean;
  onClose: () => void;
  text: string;
  fileName?: string;
  onCopy: (text: string) => void;
  onDownload: (text: string, filename: string) => void;
}

const TranscriptionTextModal: React.FC<TranscriptionTextModalProps> = ({
  open,
  onClose,
  text,
  fileName = 'transcript',
  onCopy,
  onDownload,
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      TransitionProps={{
        timeout: 100
      }}
      disableScrollLock={true}
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          background: '#ffffff',
          border: '1px solid #e5e7eb',
        }
      }}
    >
      {/* Заголовок */}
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
        <Typography variant="h6" sx={{ fontWeight: 500, color: '#374151' }}>
          Полный текст транскрибации
        </Typography>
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
      
      {/* Содержимое */}
      <DialogContent sx={{ p: 3, background: '#ffffff' }}>
        <Box sx={{ 
          p: 3,
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderLeft: '4px solid #10b981',
          borderRadius: 1,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          maxHeight: '60vh',
          overflow: 'auto'
        }}>
          <Typography 
            variant="body1" 
            sx={{ 
              whiteSpace: 'pre-wrap', 
              lineHeight: 1.6,
              color: '#374151',
              fontSize: '1rem'
            }}
          >
            {text}
          </Typography>
        </Box>
      </DialogContent>

      {/* Действия */}
      <DialogActions sx={{ 
        p: 3, 
        background: '#ffffff',
        borderTop: '1px solid #f3f4f6',
        justifyContent: 'center',
        gap: 2
      }}>
        <Button
          variant="outlined"
          startIcon={<ContentCopy />}
          onClick={() => onCopy(text)}
          sx={{ 
            borderColor: '#3b82f6',
            color: '#3b82f6',
            '&:hover': {
              borderColor: '#2563eb',
              backgroundColor: '#eff6ff'
            }
          }}
        >
          Копировать
        </Button>
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={() => onDownload(text, fileName)}
          sx={{ 
            borderColor: '#10b981',
            color: '#10b981',
            '&:hover': {
              borderColor: '#059669',
              backgroundColor: '#ecfdf5'
            }
          }}
        >
          Скачать
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TranscriptionTextModal;
