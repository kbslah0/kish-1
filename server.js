const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: './config/.env' });

const bookingRoutes = require('./routes/booking');

const app = express();
const PORT = process.env.PORT || 3000;

process.on('unhandledRejection', (reason) => {
  console.error('UNHANDLED REJECTION:', reason);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, '.')));

// API routes
app.use('/api/booking', bookingRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Kish Travel API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Serve index.html for all other routes (SPA-friendly)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ error: 'خطأ داخلي في الخادم' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Kish Travel API Server running on http://0.0.0.0:${PORT}`);
});
