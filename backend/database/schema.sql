-- NeuralID Database Setup
-- Run this in MySQL before starting the backend

CREATE DATABASE IF NOT EXISTS neuralid_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE neuralid_db;

-- Admins
CREATE TABLE IF NOT EXISTS admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(120) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  name       VARCHAR(80),
  created    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Students
CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20) UNIQUE NOT NULL,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(120) UNIQUE NOT NULL,
  department  VARCHAR(80),
  year        VARCHAR(20),
  enrolled    BOOLEAN DEFAULT FALSE,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_id (student_id)
);

-- Face encodings (binary blobs)
CREATE TABLE IF NOT EXISTS face_encodings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20) NOT NULL,
  encoding    LONGBLOB NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_fe_student (student_id)
);

-- Attendance records
CREATE TABLE IF NOT EXISTS attendance (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(20) NOT NULL,
  date        VARCHAR(10) NOT NULL,
  time_in     VARCHAR(8),
  confidence  FLOAT,
  session_id  VARCHAR(36),
  status      VARCHAR(20) DEFAULT 'present',
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_att_student (student_id),
  INDEX idx_att_date (date),
  UNIQUE KEY unique_daily (student_id, date)
);

-- Seed default admin (password: Admin@123)
-- bcrypt hash generated with: python -c "import bcrypt; print(bcrypt.hashpw(b'Admin@123', bcrypt.gensalt()).decode())"
INSERT IGNORE INTO admins (email, password, name)
VALUES (
  'admin@neuralid.ai',
  '$2b$12$REPLACE_WITH_REAL_BCRYPT_HASH',
  'System Admin'
);
