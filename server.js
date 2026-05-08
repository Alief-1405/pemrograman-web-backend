require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const moviesRoute = require('./routes/movie');
const authRoute = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static files untuk uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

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
      'GET /api/movies/search?judul=...&sutradara=...': 'Cari movie',
      'POST /api/movies': 'Tambah movie baru (butuh login)',
      'PUT /api/movies/:id': 'Update movie (butuh login)',
      'DELETE /api/movies/:id': 'Hapus movie (butuh login)',
      'POST /api/auth/login': 'Login',
      'POST /api/auth/logout': 'Logout'
    }
  });
});

// Error handling
app.use((req, res) => {
  res.status(404).json({
    status: 404,
    message: 'Route tidak ditemukan'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎬 Sinema Jayakarta API running on http://localhost:${PORT}`);
});
