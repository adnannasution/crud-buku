const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'data', 'buku.json');
const PEMINJAMAN_PATH = path.join(__dirname, 'data', 'peminjaman.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper: baca DB
function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

// Helper: tulis DB
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// Helper: baca/tulis DB peminjaman
function readPeminjaman() {
  const raw = fs.readFileSync(PEMINJAMAN_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writePeminjaman(data) {
  fs.writeFileSync(PEMINJAMAN_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// GET semua buku (+ search query)
app.get('/api/buku', (req, res) => {
  let buku = readDB();
  const { q } = req.query;
  if (q) {
    const keyword = q.toLowerCase();
    buku = buku.filter(b =>
      b.judul.toLowerCase().includes(keyword) ||
      b.penulis.toLowerCase().includes(keyword) ||
      b.genre.toLowerCase().includes(keyword)
    );
  }
  res.json({ success: true, total: buku.length, data: buku });
});

// GET buku by ID
app.get('/api/buku/:id', (req, res) => {
  const buku = readDB();
  const item = buku.find(b => b.id === req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
  res.json({ success: true, data: item });
});

// POST tambah buku
app.post('/api/buku', (req, res) => {
  const { judul, penulis, penerbit, tahun, genre, stok } = req.body;
  if (!judul || !penulis) {
    return res.status(400).json({ success: false, message: 'Judul dan penulis wajib diisi' });
  }
  const buku = readDB();
  const newBuku = {
    id: uuidv4(),
    judul,
    penulis,
    penerbit: penerbit || '-',
    tahun: tahun ? parseInt(tahun) : new Date().getFullYear(),
    genre: genre || 'Umum',
    stok: stok ? parseInt(stok) : 0,
    createdAt: new Date().toISOString()
  };
  buku.push(newBuku);
  writeDB(buku);
  res.status(201).json({ success: true, message: 'Buku berhasil ditambahkan', data: newBuku });
});

// PUT update buku
app.put('/api/buku/:id', (req, res) => {
  const buku = readDB();
  const idx = buku.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });

  const { judul, penulis, penerbit, tahun, genre, stok } = req.body;
  buku[idx] = {
    ...buku[idx],
    judul: judul ?? buku[idx].judul,
    penulis: penulis ?? buku[idx].penulis,
    penerbit: penerbit ?? buku[idx].penerbit,
    tahun: tahun ? parseInt(tahun) : buku[idx].tahun,
    genre: genre ?? buku[idx].genre,
    stok: stok !== undefined ? parseInt(stok) : buku[idx].stok,
    updatedAt: new Date().toISOString()
  };
  writeDB(buku);
  res.json({ success: true, message: 'Buku berhasil diupdate', data: buku[idx] });
});

// DELETE buku
app.delete('/api/buku/:id', (req, res) => {
  let buku = readDB();
  const idx = buku.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
  const deleted = buku.splice(idx, 1)[0];
  writeDB(buku);
  res.json({ success: true, message: 'Buku berhasil dihapus', data: deleted });
});

// GET semua peminjaman
app.get('/api/peminjaman', (req, res) => {
  const peminjaman = readPeminjaman();
  res.json({ success: true, total: peminjaman.length, data: peminjaman });
});

// POST pinjam buku
app.post('/api/peminjaman', (req, res) => {
  const { bukuId, peminjam } = req.body;
  if (!bukuId || !peminjam) {
    return res.status(400).json({ success: false, message: 'Buku dan nama peminjam wajib diisi' });
  }

  const buku = readDB();
  const idx = buku.findIndex(b => b.id === bukuId);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
  if (buku[idx].stok < 1) return res.status(400).json({ success: false, message: 'Stok buku habis' });

  buku[idx].stok -= 1;
  writeDB(buku);

  const list = readPeminjaman();
  const newPeminjaman = {
    id: uuidv4(),
    bukuId,
    judulBuku: buku[idx].judul,
    peminjam,
    tanggalPinjam: new Date().toISOString(),
    tanggalKembali: null,
    status: 'Dipinjam'
  };
  list.push(newPeminjaman);
  writePeminjaman(list);
  res.status(201).json({ success: true, message: 'Buku berhasil dipinjam', data: newPeminjaman });
});

// PUT kembalikan buku
app.put('/api/peminjaman/:id/kembalikan', (req, res) => {
  const list = readPeminjaman();
  const idx = list.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Data peminjaman tidak ditemukan' });
  if (list[idx].status === 'Dikembalikan') {
    return res.status(400).json({ success: false, message: 'Buku sudah dikembalikan' });
  }

  list[idx].status = 'Dikembalikan';
  list[idx].tanggalKembali = new Date().toISOString();
  writePeminjaman(list);

  const buku = readDB();
  const bIdx = buku.findIndex(b => b.id === list[idx].bukuId);
  if (bIdx !== -1) {
    buku[bIdx].stok += 1;
    writeDB(buku);
  }

  res.json({ success: true, message: 'Buku berhasil dikembalikan', data: list[idx] });
});

// Serve SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n📚 Buku CRUD Server berjalan di http://localhost:${PORT}\n`);
});
