import React from 'react';
import { Box, Grid, Card, CardContent, Skeleton } from '@mui/material';

const LoadingSkeletons: React.FC = () => {
  return (
    <Box sx={{ p: 3, userSelect: 'none' }}>
      {/* Скелетон для фильтров */}
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 2, mb: 2, userSelect: 'none' }} />
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Skeleton variant="rounded" width={120} height={40} sx={{ userSelect: 'none' }} />
          <Skeleton variant="rounded" width={100} height={40} sx={{ userSelect: 'none' }} />
          <Skeleton variant="rounded" width={80} height={40} sx={{ userSelect: 'none' }} />
          <Skeleton variant="rounded" width={90} height={40} sx={{ userSelect: 'none' }} />
        </Box>
      </Box>

      {/* Скелетоны для карточек транскрипций */}
      <Grid container spacing={3}>
        {[...Array(6)].map((_, index) => (
          <Grid item xs={12} key={index}>
            <Card sx={{ p: 0, userSelect: 'none' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    {/* Название файла */}
                    <Skeleton variant="text" width="60%" height={32} sx={{ mb: 1, userSelect: 'none' }} />
                    
                    {/* Описание */}
                    <Skeleton variant="text" width="40%" height={24} sx={{ mb: 2, userSelect: 'none' }} />
                    
                    {/* Статус и дата */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Skeleton variant="rounded" width={80} height={24} sx={{ userSelect: 'none' }} />
                      <Skeleton variant="text" width={120} height={20} sx={{ userSelect: 'none' }} />
                      <Skeleton variant="text" width={100} height={20} sx={{ userSelect: 'none' }} />
                    </Box>
                  </Box>
                  
                  {/* Кнопки действий */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Skeleton variant="circular" width={40} height={40} sx={{ userSelect: 'none' }} />
                    <Skeleton variant="circular" width={40} height={40} sx={{ userSelect: 'none' }} />
                    <Skeleton variant="circular" width={40} height={40} sx={{ userSelect: 'none' }} />
                  </Box>
                </Box>
                
                {/* Текст транскрипции */}
                <Box>
                  <Skeleton variant="text" width="100%" height={20} sx={{ userSelect: 'none' }} />
                  <Skeleton variant="text" width="95%" height={20} sx={{ userSelect: 'none' }} />
                  <Skeleton variant="text" width="85%" height={20} sx={{ userSelect: 'none' }} />
                  <Skeleton variant="text" width="90%" height={20} sx={{ userSelect: 'none' }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default LoadingSkeletons;
