// server/server.js — Main Express server entry point
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

// Import rate limiters
const { authLimiter, apiLimiter } = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/auth');
const trainingRoutes = require('./routes/training');
const nutritionRoutes = require('./routes/nutrition');

// Auto-seed nutrition data on startup
require('./db/seed');

const app = express();
const PORT = process.env.PORT || 3000;

// ──────────────────────────── Global Middleware ────────────────────────────

// Security headers
app.use(helmet());

// CORS
app.use(cors());

// JSON body parsing with size limit
app.use(express.json({ limit: '10kb' }));

// Serve static files from public/
app.use(express.static(path.join(__dirname, '..', 'public')));

// ──────────────────────────── Rate Limiting ────────────────────────────

// General API rate limit
app.use('/api/', apiLimiter);

// Strict rate limit on auth endpoints
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ──────────────────────────── Routes ────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/nutrition', nutritionRoutes);

// ──────────────────────────── SPA Catch-All ────────────────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ──────────────────────────── Error Handling ────────────────────────────

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Unbehandelter Fehler:', err);
  res.status(500).json({ error: 'Ein unerwarteter Serverfehler ist aufgetreten.' });
});

// ──────────────────────────── Start Server ────────────────────────────

app.listen(PORT, () => {
  console.log(`🏋️ Fitness-Plattform Server läuft auf Port ${PORT}`);
  console.log(`   Umgebung: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
