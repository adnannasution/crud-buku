# 📚 Perpustakaan — CRUD Buku

Aplikasi CRUD buku berbasis web single page menggunakan **Express.js** + **JSON file database**.

## Cara Menjalankan

### 1. Install dependencies
```bash
npm install
```

### 2. Jalankan server
```bash
npm start
```

### 3. Buka di browser
```
http://localhost:3000
```

---

## Struktur Project

```
buku-crud/
├── server.js          # Backend Express.js
├── package.json
├── data/
│   └── buku.json      # Database JSON
└── public/
    └── index.html     # Frontend SPA
```

## API Endpoints

| Method | Endpoint          | Keterangan                   |
|--------|-------------------|------------------------------|
| GET    | /api/buku         | Ambil semua buku             |
| GET    | /api/buku?q=...   | Search buku (judul/penulis/genre) |
| GET    | /api/buku/:id     | Ambil buku by ID             |
| POST   | /api/buku         | Tambah buku baru             |
| PUT    | /api/buku/:id     | Update buku                  |
| DELETE | /api/buku/:id     | Hapus buku                   |

## Fitur

- ✅ Tambah, baca, edit, hapus buku
- ✅ Search real-time (judul, penulis, genre)
- ✅ Indikator stok (hijau / kuning / merah)
- ✅ Konfirmasi sebelum hapus
- ✅ Notifikasi toast
- ✅ Data tersimpan permanen di `data/buku.json`
- ✅ Responsif (mobile-friendly)
"# crud-buku" 
