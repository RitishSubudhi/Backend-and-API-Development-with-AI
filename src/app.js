const express = require('express');
const mongoose = require('mongoose');

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Body parser ──────────────────────────────────────────
app.use(express.json());

// ── Database connection (skipped during tests) ───────────
if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB connected'))
    .catch((err) => console.error('❌ MongoDB error:', err));
}

// ── Routes ───────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Vibe Coder API is running 🚀', version: '1.0.0' });
});

app.use('/api/auth', authRoutes);   // POST /register, POST /login
app.use('/api/users', userRoutes);  // CRUD — protected by JWT

// ── 404 handler ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Global error handler (must be last) ──────────────────
app.use(errorHandler);

module.exports = app;
