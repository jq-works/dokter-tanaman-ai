# 🌱 Dokter Tanaman

Foto tanamanmu, tahu masalahnya dalam 10 detik.

**Live app:** https://GANTI-DENGAN-LINK.run.app
**Video demo:** GANTI-DENGAN-LINK-VIDEO

## Masalah
Banyak orang punya tanaman di rumah tetapi tidak tahu harus berbuat apa saat daunnya menguning, berbercak, atau layu. Informasi di internet membingungkan, dan bertanya ke ahli tidak selalu mudah. Akibatnya tanaman dibiarkan mati atau diberi obat yang salah.

## Solusi
Dokter Tanaman memakai Gemini untuk mengenali tanaman apa pun dari satu foto, menilai kesehatannya, dan memberi langkah yang bisa dilakukan hari ini dengan bahan yang ada di rumah, dalam bahasa sehari-hari.

## Fitur
- Diagnosis dari satu foto, untuk semua jenis tanaman
- Status jelas: Sehat / Perlu Perhatian / Butuh Tindakan Segera
- Checklist "Lakukan Hari Ini" (maksimal 3 langkah, utamakan bahan rumah tangga)
- Peringatan jika penyakitnya menular
- Pengingat cek ulang ke kalender HP (.ics)
- Tombol Bacakan untuk pengguna lanjut usia
- Chat tanya lanjut tentang hasil diagnosis
- Riwayat pemeriksaan, tanpa login

## Teknologi
- Dibuat dengan Google AI Studio (Build mode)
- Gemini API (@google/genai) dengan structured output (responseSchema)
- React + TypeScript + Tailwind
- Deploy di Google Cloud Run

## Catatan
Saran AI bukan pengganti ahli pertanian.

Dibuat untuk DevFest Surabaya 2026.
