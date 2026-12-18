# Inventory Management REST API

## Backend Development, CI/CD, and Home Server Deployment

### 1. Project Overview

Inventory Management REST API merupakan aplikasi backend untuk mengelola data produk, persediaan stok, dan riwayat pergerakan stok.

Proyek ini dikembangkan sebagai praktik penerapan Backend Development dan DevOps, mulai dari pembangunan REST API, pengujian aplikasi, containerization, otomatisasi CI/CD, hingga deployment pada Ubuntu Home Server.

### 2. Technology Stack

- JavaScript ES Modules
- Node.js 26
- Express.js 5
- PostgreSQL 16
- Node.js Built-in Test Runner
- ESLint
- Docker Engine
- Docker Compose
- Git dan GitHub
- GitHub Actions
- GitHub Container Registry (GHCR)

### 3. Main API Endpoints

| Method | Endpoint                  | Description                     |
| ------ | ------------------------- | ------------------------------- |
| GET    | /health                   | Memeriksa kesehatan aplikasi    |
| POST   | /products                 | Membuat produk                  |
| GET    | /products                 | Mengambil seluruh produk        |
| GET    | /products/:id             | Mengambil detail produk         |
| POST   | /products/:id/adjustments | Melakukan penyesuaian stok      |
| GET    | /products/:id/movements   | Melihat riwayat pergerakan stok |

### 4. Business Rules

1. SKU produk harus unik.
2. Stok tidak boleh bernilai negatif.
3. Setiap penyesuaian stok harus dicatat.
4. Perubahan stok menggunakan database transaction.
5. Perubahan stok secara bersamaan harus menjaga konsistensi data.

### 5. Testing and Code Quality

Pengujian yang diterapkan meliputi:

- Unit Testing.
- Integration Testing.
- ESLint Code Quality.
- npm Security Audit.
- Docker Build Verification.

### 6. CI/CD Implementation

GitHub Actions digunakan untuk mengotomatisasi proses Continuous Integration dan Continuous Deployment.

**Continuous Integration:**

- Dependency installation.
- ESLint.
- Unit Testing.
- Integration Testing.
- Security Audit.
- Docker Image Build.

**Continuous Deployment:**

- Trigger setelah perubahan masuk ke branch main.
- Build Docker Image.
- Login ke GHCR menggunakan GITHUB_TOKEN.
- Publish Docker Image.
- Menghasilkan tag latest dan commit SHA.

GitHub Repository:

https://github.com/hakimxiao/inventory-api

Docker Image:

ghcr.io/hakimxiao/inventory-api:latest

### 7. Failure Simulation and Recovery

Simulasi kegagalan dilakukan untuk memahami respons CI Pipeline terhadap kesalahan.

Jenis simulasi:

- Code Quality Failure.
- Unit Test Failure.
- Docker Build Failure.

Setelah simulasi, dilakukan proses recovery untuk mengembalikan project ke kondisi normal.

### 8. Home Server Deployment

Aplikasi di-deploy pada laptop Ubuntu menggunakan Docker Desktop dan Docker Compose.

Komponen deployment:

- Inventory API.
- PostgreSQL 16.
- Docker Persistent Volume.
- GHCR sebagai image registry.

Home Server IP saat pengujian:

192.168.1.15

API Port:

3000

### 9. Deployment Verification

Pengujian deployment meliputi:

- Container status verification.
- Database health check.
- API health check.
- Product API testing.
- Stock adjustment testing.
- Cross-device testing dari laptop Windows.
- Persistence testing setelah container restart.

Seluruh pengujian deployment tersebut berhasil dilakukan.

### 10. Project Outcome

Proyek ini menghasilkan sebuah REST API yang telah melalui proses pengembangan backend, pengujian, otomatisasi CI/CD, publikasi Docker Image, serta deployment pada Ubuntu Home Server.

Proyek ini juga memberikan pengalaman praktik mengenai alur kerja pengembangan aplikasi modern dari source code hingga aplikasi berjalan pada lingkungan server.
