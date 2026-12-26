# video-reels

Mesin video pendek 3D (9:16) yang seluruhnya dibuat dari kode: Three.js di Chrome + ffmpeg.

| Folder | Isi |
|---|---|
| `engine/` | `lib.js` bentuk, material, tekstur · `character.js` karakter · `main.js` render, cahaya, teks · `render.py` perintah |
| `videos/NNN-judul/` | `naskah.md` · `shots.js` tiap shot · `sets.js` lokasi dan benda · `sfx.py` efek suara · `waktu.json` waktu narasi · `gabung.sh` campur suara |
| `vendor/three/` | Three.js (lisensi MIT) |
| `CLAUDE.md` | aturan kerja, dibaca sebelum bikin video baru |

```bash
# gambar cek: awal, tengah, akhir tiap shot
python3 engine/render.py stills videos/001-lift-75-lantai --w 432 --at 0.05,0.5,0.95 --out out/cek
# pratinjau
python3 engine/render.py video videos/001-lift-75-lantai --w 540 --fps 30 --out out/pratinjau.mp4
# final 1080x1920
python3 engine/render.py video videos/001-lift-75-lantai --w 1080 --fps 30 --crf 17 --out out/final.mp4
python3 videos/001-lift-75-lantai/sfx.py out/sfx.wav
videos/001-lift-75-lantai/gabung.sh out/final.mp4 narasi.mp3 out/sfx.wav out/final-suara.mp4
```
Render final 1080p makan sekitar 1,5 jam di mesin 2 inti tanpa GPU.
Butuh: Python + playwright + numpy, Google Chrome, ffmpeg, font Montserrat.
Render menyimpan satu mp4 per shot di `out/NAMA_parts/`. Untuk mengulang satu shot, hapus file shot itu lalu jalankan lagi.

## Status
- 001 `lift-75-lantai`: selesai, versi yang disetujui = narasi rapat 60,2 detik (`lift-75-lantai-cepat.mp4`).
