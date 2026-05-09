import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Container, Box } from '@mui/material';
import { motion } from 'framer-motion';

import Header from './components/Header';
import HomePage from './pages/HomePage';
import TranscriptionsPage from './pages/TranscriptionsPage';

function App() {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Header />
           <Routes>
             <Route path="/" element={
               <Container maxWidth="xl" sx={{ py: 4 }}>
                 <motion.div
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.6 }}
                 >
                   <HomePage />
                 </motion.div>
               </Container>
             } />
             <Route path="/transcriptions" element={
          <Container maxWidth="xl" sx={{ py: 4 }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <TranscriptionsPage />
            </motion.div>
          </Container>
        } />
      </Routes>
    </Box>
  );
}

export default App;
