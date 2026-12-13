-- Manajemen Keuangan Mahasiswa — skema MySQL (7 tabel sesuai ERD)
-- Bisa diimpor lewat phpMyAdmin, atau jalankan: npm run db:init (di folder backend)
CREATE DATABASE IF NOT EXISTS keuangan_mahasiswa
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE keuangan_mahasiswa;

CREATE TABLE IF NOT EXISTS pengguna (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama        VARCHAR(100) NOT NULL,
  nim         VARCHAR(20)  NOT NULL UNIQUE,
  pin_hash    VARCHAR(255) NOT NULL,  -- hash scrypt, PIN mentah tidak disimpan
  pin_salt    VARCHAR(64)  NOT NULL,  -- salt untuk enkripsi catatan di frontend
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS akun (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id  INT UNSIGNED NOT NULL,
  nama         VARCHAR(50) NOT NULL,
  jenis        ENUM('tunai','bank','ewallet','tabungan') NOT NULL DEFAULT 'tunai',
  saldo_awal   BIGINT NOT NULL DEFAULT 0,
  ikon         VARCHAR(10) DEFAULT '💵',
  CONSTRAINT fk_akun_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS kategori (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id INT UNSIGNED NOT NULL,
  nama        VARCHAR(60) NOT NULL,
  jenis       ENUM('masuk','keluar') NOT NULL,
  ikon        VARCHAR(10) DEFAULT '📦',
  CONSTRAINT fk_kategori_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transaksi (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id INT UNSIGNED NOT NULL,
  akun_id     INT UNSIGNED NOT NULL,
  kategori_id INT UNSIGNED NOT NULL,
  jenis       ENUM('masuk','keluar') NOT NULL,
  nominal     BIGINT NOT NULL CHECK (nominal > 0),
  tanggal     DATE NOT NULL,
  catatan     TEXT,  -- ciphertext AES-GCM dari frontend, server tidak bisa membaca
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_transaksi_pengguna_tanggal (pengguna_id, tanggal),
  CONSTRAINT fk_transaksi_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE,
  CONSTRAINT fk_transaksi_akun FOREIGN KEY (akun_id)
    REFERENCES akun(id) ON DELETE CASCADE,
  CONSTRAINT fk_transaksi_kategori FOREIGN KEY (kategori_id)
    REFERENCES kategori(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS budget (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id INT UNSIGNED NOT NULL,
  kategori_id INT UNSIGNED NOT NULL,
  bulan       CHAR(7) NOT NULL,  -- format YYYY-MM
  batas       BIGINT NOT NULL CHECK (batas > 0),
  UNIQUE KEY uq_budget (pengguna_id, kategori_id, bulan),
  CONSTRAINT fk_budget_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE,
  CONSTRAINT fk_budget_kategori FOREIGN KEY (kategori_id)
    REFERENCES kategori(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tagihan (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id         INT UNSIGNED NOT NULL,
  nama                VARCHAR(80) NOT NULL,
  nominal             BIGINT NOT NULL CHECK (nominal > 0),
  tanggal_jatuh_tempo DATE NOT NULL,
  status              ENUM('belum','lunas') NOT NULL DEFAULT 'belum',
  CONSTRAINT fk_tagihan_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS target_tabungan (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pengguna_id      INT UNSIGNED NOT NULL,
  nama             VARCHAR(80) NOT NULL,
  target           BIGINT NOT NULL CHECK (target > 0),
  terkumpul        BIGINT NOT NULL DEFAULT 0,
  nabung_per_bulan BIGINT NOT NULL DEFAULT 0,
  CONSTRAINT fk_target_pengguna FOREIGN KEY (pengguna_id)
    REFERENCES pengguna(id) ON DELETE CASCADE
) ENGINE=InnoDB;
