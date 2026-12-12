# 🌱 Dokter Tanaman

**Foto tanamanmu, tahu masalahnya dalam 10 detik, dan dapat langkah perawatan yang bisa langsung dikerjakan hari ini.**

Dokter Tanaman adalah web app pendamping perawatan tanaman harian berbasis AI Gemini. Cukup dengan satu foto, aplikasi mengenali jenis tanaman, menilai kesehatannya, dan menjelaskan masalahnya dalam bahasa sehari-hari. Setelah itu, aplikasi membantu pengguna merawat tanamannya setiap hari lewat jadwal, pengingat, dan pemantauan perkembangan.

🔗 **Live App:** https://GANTI-DENGAN-LINK.run.app
🎬 **Video Demo:** https://GANTI-DENGAN-LINK-VIDEO
🏆 Dibuat untuk **DevFest Surabaya 2026**

---

## 📌 Masalah

Banyak orang punya tanaman di rumah, dari tanaman hias, cabai, tomat, sampai sayur di pekarangan, tetapi tidak tahu harus berbuat apa saat daunnya menguning, berbercak, atau layu.

- Informasi di internet membingungkan dan penuh istilah teknis.
- Bertanya ke ahli pertanian tidak selalu mudah.
- Jadwal siram dan pupuk sering terlupa.

Akibatnya tanaman dibiarkan sampai mati, atau diberi obat yang salah.

**Target pengguna:** pemilik tanaman rumahan, ibu rumah tangga, petani kecil, penjual tanaman, pelajar, dan orang tua yang kurang akrab dengan teknologi.

## 💡 Solusi

Dokter Tanaman menggabungkan **diagnosis AI dari foto** dengan **pendamping perawatan harian**:

1. **Foto** tanaman (kamera, galeri, seret & lepas, atau webcam).
2. **Diagnosis** dalam ±10 detik: jenis tanaman, status kesehatan, penyebab, dan tingkat keyakinan.
3. **Lakukan Hari Ini**: maksimal 3 langkah berbentuk checklist, mengutamakan bahan yang ada di rumah.
4. **Simpan ke Kebunku**: dapat jadwal siram dan pupuk otomatis, pengingat, serta pemantauan perkembangan.

---

## ✨ Fitur

### 🩺 Diagnosis Tanaman
- Mengenali **semua jenis tanaman** dari satu foto
- Status jelas: 🟢 Sehat / 🟡 Perlu Perhatian / 🔴 Butuh Tindakan Segera
- Meteran kesehatan dan label keyakinan (tinggi / sedang / rendah)
- Penjelasan masalah dalam bahasa sehari-hari
- Checklist **"Lakukan Hari Ini"** dan daftar bahan yang dibutuhkan
- Peringatan jika penyakitnya **bisa menular**
- Koreksi manual lewat **"Bukan tanaman ini?"**
- Panduan foto dan layar tinjau sebelum analisis
- Jujur: memberi tahu jika tanaman sehat atau jika foto bukan tanaman

### 📈 Pantau Perkembangan
- **Periksa ulang** tanaman yang sama dan bandingkan foto sebelum vs sesudah
- Badge perkembangan: ⬆️ Membaik / ➡️ Sama / ⬇️ Memburuk

### 🪴 Kebunku
- Koleksi tanaman pribadi dengan nama panggilan dan lokasi
- Jadwal siram dan pupuk dibuat otomatis oleh AI
- Tombol "Sudah Disiram" dan "Sudah Dipupuk"
- Timeline riwayat kesehatan dan catatan tanaman
- Daftar "Ingin Ditanam"

### 🏠 Beranda Harian
- **Tugas Hari Ini** otomatis dari Kebunku (siram, pupuk, cek ulang)
- **Cuaca dan saran harian** (contoh: "Kemungkinan hujan, tanaman di teras tidak perlu disiram")
- Streak merawat dan daftar tanaman yang butuh perhatian

### 📚 Pelajari
- **Tanya Dokter Tanaman**: chat, bisa dengan suara 🎤
- 8 masalah umum tanaman beserta ciri, penyebab, dan solusinya
- **Resep alami dari dapur** (bawang putih, air sabun, air cucian beras, dll.)
- Rekomendasi tanaman yang cocok sesuai tempat, waktu, dan tujuan

### ♿ Aksesibilitas & Kenyamanan
- 🌐 Bahasa: **Indonesia / English / Jawa** (antarmuka dan jawaban AI)
- 🌙 Tema: **Terang / Gelap / Ikuti Sistem**
- 🔊 **Bacakan**: hasil dibacakan dengan suara
- 🔔 Pengingat ke kalender HP (.ics)
- 🖼️ **Bagikan Kartu** hasil sebagai gambar (siap dikirim ke WhatsApp)
- 🏅 Lencana pencapaian
- 📱 Bisa dipasang di layar utama HP (PWA)
- 💻 Responsif penuh untuk HP, tablet, dan desktop
- 💾 Cadangan dan pemulihan data (JSON)

---

## 🛠️ Teknologi

| Bagian | Teknologi |
|---|---|
| Pembuatan aplikasi | **Google AI Studio** (Build mode) |
| Desain UI | **Google Stitch** |
| Model AI | **Gemini API** (`@google/genai`) dengan structured output (`responseSchema`), cadangan otomatis ke Gemini Flash-Lite |
| Frontend | React, TypeScript, Tailwind CSS, lucide-react |
| Backend | Server ringan untuk endpoint API (API key aman di server) |
| Deploy | **Google Cloud Run** |
| Data cuaca | Open-Meteo API |
| Fitur browser | Web Speech API (suara), Web Share API, Geolocation, getUserMedia (webcam), PWA |
| Penyimpanan | localStorage (tanpa login, data tetap di perangkat pengguna) |

### Endpoint API

| Endpoint | Fungsi |
|---|---|
| `POST /api/diagnose` | Diagnosis tanaman dari foto (dan perbandingan perkembangan) |
| `POST /api/ask` | Tanya jawab lanjutan dengan Dokter Tanaman |
| `POST /api/care-plan` | Membuat jadwal siram dan pupuk tanaman |
| `POST /api/learn` | Konten masalah umum tanaman |
| `POST /api/recommend` | Rekomendasi tanaman yang cocok |

Semua endpoint memakai retry otomatis (2 kali) dan model cadangan agar tetap stabil saat server Gemini sedang ramai.

---

## 🔄 Cara Kerja

```
📷 Foto → 🔍 Tinjau → 🤖 Gemini (server) → 📋 Hasil diagnosis
                                              ├─ ✅ Lakukan Hari Ini
                                              ├─ 🪴 Simpan ke Kebunku → 📅 Jadwal & Tugas Harian
                                              └─ 📸 Periksa Ulang → 📈 Perkembangan
```

---

## 🚀 Menjalankan Secara Lokal

> Proyek ini dibuat dan dideploy dari Google AI Studio. Untuk menjalankan di komputer sendiri:

1. Clone repositori
   ```bash
   git clone https://github.com/GANTI-USERNAME/dokter-tanaman.git
   cd dokter-tanaman
   ```
2. Install dependensi
   ```bash
   npm install
   ```
3. Buat file `.env` dan isi API key Gemini (dapatkan di [aistudio.google.com](https://aistudio.google.com))
   ```
   GEMINI_API_KEY=isi_api_key_kamu
   ```
4. Jalankan aplikasi
   ```bash
   npm run dev
   ```
   (Sesuaikan perintah dengan script di `package.json` jika berbeda.)

> ⚠️ Jangan pernah meng-commit file `.env` atau API key ke repositori.

---

## 📸 Tangkapan Layar

| Beranda | Hasil Diagnosis | Kebunku |
|---|---|---|
| ![Beranda](docs/beranda.png) | ![Hasil](docs/hasil.png) | ![Kebunku](docs/kebunku.png) |

| Pelajari | Mode Gelap | Desktop |
|---|---|---|
| ![Pelajari](docs/pelajari.png) | ![Gelap](docs/gelap.png) | ![Desktop](docs/desktop.png) |

*(Simpan tangkapan layar di folder `docs/` dengan nama file di atas.)*

---

## 🔒 Privasi

- Foto hanya dikirim untuk dianalisis dan **tidak disimpan di server**.
- Riwayat, Kebunku, dan pengaturan **hanya tersimpan di perangkat pengguna** (localStorage).
- Lokasi hanya diminta jika pengguna menekan tombol cuaca, dan hanya dipakai untuk mengambil data cuaca.
- Tanpa login dan tanpa iklan.

## ⚠️ Catatan

Saran dari Dokter Tanaman dihasilkan oleh AI dan **bukan pengganti ahli pertanian**. Untuk penggunaan obat atau pestisida, selalu pakai sarung tangan dan ikuti aturan pada label. Untuk resep alami, coba dulu di 1–2 daun dan tunggu 24 jam sebelum dipakai ke seluruh tanaman.

---

## 👤 Pembuat

**Jackqqq**: dibuat sepenuhnya dengan Google AI Studio dan Gemini untuk DevFest Surabaya 2026.

## 📄 Lisensi

MIT License
