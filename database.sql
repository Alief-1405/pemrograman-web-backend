-- Database untuk Sinema Jayakarta
CREATE DATABASE IF NOT EXISTS sinema_jayakarta;
USE sinema_jayakarta;

-- Table Users untuk Authentication
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table Movie
CREATE TABLE IF NOT EXISTS movie (
  id_film INT PRIMARY KEY AUTO_INCREMENT,
  judul VARCHAR(255) NOT NULL,
  sutradara VARCHAR(255) NOT NULL,
  tahun INT,
  genre VARCHAR(100),
  deskripsi TEXT,
  durasi INT,
  cover VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO users (username, password, role) VALUES
('admin', '$2b$10$xojESI5H9Yh0BrkRB8DqNucfSctecuTFm9Q07WAY/XnVUjZPH/t9O', 'admin');

-- Sample Data Movies
INSERT INTO movie (judul, sutradara, tahun, genre, deskripsi, durasi) VALUES
('Laskar Pelangi', 'Riri Riza', 2008, 'Drama', 'Cerita tentang sepuluh anak sekolah', 123),
('Soekarno', 'Hanung Bramantyo', 2013, 'Biografi', 'Perjuangan kemerdekaan Indonesia', 291),
('Ada Apa Dengan Cinta', 'Rudy Soedjarwo', 2002, 'Romantis', 'Kisah cinta remaja di era digital', 124);
