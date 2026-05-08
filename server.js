require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const moviesRoute = require('./routes/movie');
const authRoute = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 4000;

// CORS — izinkan request dari frontend Next.js
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static files untuk uploads — dengan header CORS eksplisit
app.use('/uploads', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', moviesRoute);
app.use('/api', authRoute);

// Route default
app.get('/', (req, res) => {
  res.json({
    message: '🎬 Sinema Jayakarta API',
    version: '1.0.0',
    endpoints: {
      'GET /api/movies': 'Ambil semua data movie',
      'GET /api/movies/:id': 'Ambil data movie berdasarkan ID',
      'GET /api/movies/search?judul=...': 'Cari movie',
      'POST /api/movies': 'Tambah movie baru (butuh login)',
      'PUT /api/movies/:id': 'Update movie (butuh login)',
      'DELETE /api/movies/:id': 'Hapus movie (butuh login)',
      'POST /api/auth/login': 'Login',
      'POST /api/auth/logout': 'Logout',
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: 404, message: 'Route tidak ditemukan' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎬 Sinema Jayakarta API running on http://localhost:${PORT}`);
});
