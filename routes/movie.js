const express = require('express');
const router = express.Router();
const pool = require('../database');
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');

// Konfigurasi multer untuk upload file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cover-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Hanya file gambar yang diperbolehkan!'));
    }
  }
});

// GET - Ambil semua data movie dengan pagination
router.get('/movies', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT * FROM movie ORDER BY id_film DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM movie');
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      status: 200,
      message: 'Data berhasil diambil',
      data: rows,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error mengambil data',
      error: error.message
    });
  }
});

// GET - Cari data berdasarkan judul atau sutradara dengan pagination
// PENTING: harus di atas /movies/:id agar 'search' tidak dianggap sebagai :id
router.get('/movies/search', async (req, res) => {
  try {
    const { judul, sutradara, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM movie WHERE 1=1';
    let params = [];
    let conditions = [];

    if (judul) {
      conditions.push('judul LIKE ?');
      params.push(`%${judul}%`);
    }

    if (sutradara) {
      conditions.push('sutradara LIKE ?');
      params.push(`%${sutradara}%`);
    }

    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }

    query += ' ORDER BY id_film DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [rows] = await pool.query(query, params);

    // Count total results
    let countQuery = 'SELECT COUNT(*) as total FROM movie WHERE 1=1';
    if (conditions.length > 0) {
      countQuery += ' AND ' + conditions.join(' AND ');
    }
    const [countResult] = await pool.query(countQuery, params.slice(0, -2));
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    if (rows.length === 0) {
      return res.status(404).json({
        status: 404,
        message: 'Tidak ada data yang ditemukan'
      });
    }

    res.json({
      status: 200,
      message: 'Data berhasil ditemukan',
      data: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error mencari data',
      error: error.message
    });
  }
});

// GET - Ambil data berdasarkan ID
router.get('/movies/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM movie WHERE id_film = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        status: 404,
        message: 'Data movie tidak ditemukan'
      });
    }

    res.json({
      status: 200,
      message: 'Data berhasil diambil',
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error mengambil data',
      error: error.message
    });
  }
});

// POST - Tambah data movie baru (butuh authentication)
router.post('/movies', authenticateToken, upload.single('coverFile'), async (req, res) => {
  try {
    const { judul, sutradara, tahun, genre, deskripsi, durasi } = req.body;
    const cover = req.file ? `/uploads/${req.file.filename}` : null;

    // Validasi field wajib
    if (!judul || !sutradara) {
      return res.status(400).json({
        status: 400,
        message: 'Judul dan sutradara harus diisi'
      });
    }

    const query = 'INSERT INTO movie (judul, sutradara, tahun, genre, deskripsi, durasi, cover) VALUES (?, ?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(query, [judul, sutradara, tahun || null, genre || null, deskripsi || null, durasi || null, cover]);

    res.status(201).json({
      status: 201,
      message: 'Data movie berhasil ditambahkan',
      id: result.insertId,
      data: {
        id_film: result.insertId,
        judul,
        sutradara,
        tahun: tahun || null,
        genre: genre || null,
        deskripsi: deskripsi || null,
        durasi: durasi || null,
        cover: cover
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error menambah data',
      error: error.message
    });
  }
});

// PUT - Update data movie berdasarkan ID (butuh authentication)
router.put('/movies/:id', authenticateToken, upload.single('coverFile'), async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, sutradara, tahun, genre, deskripsi, durasi } = req.body;
    const cover = req.file ? `/uploads/${req.file.filename}` : null;

    // Cek apakah movie ada
    const [checkRows] = await pool.query('SELECT * FROM movie WHERE id_film = ?', [id]);
    if (checkRows.length === 0) {
      return res.status(404).json({
        status: 404,
        message: 'Data movie tidak ditemukan'
      });
    }

    // Validasi minimal judul atau sutradara harus ada
    if (!judul && !sutradara) {
      return res.status(400).json({
        status: 400,
        message: 'Minimal judul atau sutradara harus diisi'
      });
    }

    // Build update query dinamis
    const updates = [];
    const values = [];

    if (judul) { updates.push('judul = ?'); values.push(judul); }
    if (sutradara) { updates.push('sutradara = ?'); values.push(sutradara); }
    if (tahun) { updates.push('tahun = ?'); values.push(tahun); }
    if (genre) { updates.push('genre = ?'); values.push(genre); }
    if (deskripsi) { updates.push('deskripsi = ?'); values.push(deskripsi); }
    if (durasi) { updates.push('durasi = ?'); values.push(durasi); }
    if (cover) { updates.push('cover = ?'); values.push(cover); }

    values.push(id);

    const query = `UPDATE movie SET ${updates.join(', ')} WHERE id_film = ?`;
    await pool.query(query, values);

    // Ambil data yang sudah diupdate
    const [updatedRows] = await pool.query('SELECT * FROM movie WHERE id_film = ?', [id]);

    res.json({
      status: 200,
      message: 'Data movie berhasil diperbarui',
      data: updatedRows[0]
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error mengupdate data',
      error: error.message
    });
  }
});

// DELETE - Hapus data movie berdasarkan ID (butuh authentication)
router.delete('/movies/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Cek apakah movie ada
    const [checkRows] = await pool.query('SELECT * FROM movie WHERE id_film = ?', [id]);
    if (checkRows.length === 0) {
      return res.status(404).json({
        status: 404,
        message: 'Data movie tidak ditemukan'
      });
    }

    const deletedData = checkRows[0];

    // Hapus data
    await pool.query('DELETE FROM movie WHERE id_film = ?', [id]);

    res.json({
      status: 200,
      message: 'Data movie berhasil dihapus',
      data: deletedData
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error menghapus data',
      error: error.message
    });
  }
});

module.exports = router;