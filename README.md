# Plant Patrol

Game simulasi perawatan mesin berbasis web (top-down). Pemain menjadi teknisi
yang memeriksa dan memperbaiki mesin CNC dan konveyor sebelum rusak.

Dibuat dengan Node.js, Express, EJS, dan Sequelize (SQLite).

## Anggota Tim
- Kaysan Fadhil Wibowo (2610312085)
- Muhammad Arsyad (2610312073)
- Raisha Azzahra (2610312074)

## Persyaratan
- Node.js versi 18 atau lebih baru

## Instalasi
```bash
git clone https://github.com/Raisha074/plant-patrol.git
cd plant-patrol
npm install
```

## Menjalankan
```bash
npm start
```
Buka http://localhost:3000 di peramban.

Database (`plant.sqlite`) dan folder `reports/` dibuat otomatis.

## Rekomendasi AI (opsional)
Tanpa pengaturan apa pun, rekomendasi dibuat oleh aturan sederhana di server.
Untuk memakai API AI, atur kunci API sebelum menjalankan:

```bash
# Windows (PowerShell)
$env:ANTHROPIC_API_KEY="kunci-api-kamu"
# Mac / Linux
export ANTHROPIC_API_KEY="kunci-api-kamu"

npm start
```

## Cara Bermain
- WASD / panah: jalan
- E: ambil suku cadang di gudang (maks. 3)
- I: periksa mesin
- R: perbaiki mesin (1 suku cadang, 3 langkah)
- Spasi: tunggu

Menang jika availability minimal 85% di akhir shift (240 langkah)
dan biaya downtime tidak melewati $6.000.

## Struktur Folder
| Folder | Isi |
|---|---|
| `models/` | Model Sequelize dan relasi tabel |
| `routes/` | Rute halaman dan API |
| `services/` | Integrasi AI dan ekspor laporan |
| `views/` | Template EJS (layout, halaman) |
| `public/` | CSS dan JavaScript sisi peramban (`engine.js` berisi rumus) |