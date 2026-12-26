# Aturan kerja video

## Urutan
1. Tiga fakta nyata, masing-masing dengan judul dan sumber. Rekomendasikan satu, tunggu pilihan.
2. Naskah dan pratinjau dulu. Render final hanya setelah disetujui.
3. Cek tiap shot dari gambarnya (awal, tengah, akhir), perbaiki, baru render video.
4. Simpan kode dan aturan baru di repo ini.

## Narasi
- Durasi shot dan teks diatur di `waktu.json`, mengikuti jeda pada MP3 narasi. Gerak di dalam shot diregangkan otomatis; efek suara ikut bergeser.
- Shot yang jadi lebih dari 4 detik dipecah dengan potongan kamera (contoh: `udara`, `kabel-numpuk`).
- Narasi berakhir tepat di akhir video supaya kalimat terakhir langsung menyambung ke kalimat pertama.
- `gabung.sh` mencampur narasi dan efek. File MP3 tidak ikut disimpan di repo karena repo ini publik.

- Narasi harus rapat: jeda antarkalimat paling lama ±0,26 detik, jeda panjang hanya sebelum momen kaget ("putus", hantaman). Target ±2,6 kata per detik ke atas.
- `rapat.py` memotong jeda, `rapatkan_video.py` menyesuaikan video jadi tanpa menggambar ulang, `sfx.py` menerima peta waktunya.
- Musik latar tegang yang hening sesaat sebelum momen kaget. Jangan meniru atau mengkloning suara narator kanal lain.

## Retensi
- Detik pertama = momen paling aneh. Tanpa salam, tanpa logo.
- Taruhannya jelas dalam ±8 detik. Jawaban ditahan sampai bagian akhir.
- Gambar berganti tiap 2-4 detik, dan setiap shot membawa informasi baru.
- Kamera ngebut lalu mengerem di awal shot, setelah itu bergerak pelan (`cam()`).
- Penutup = ironi, lalu kalimat menggantung yang disambung kalimat pertama. Tanpa outro.
- Cerita harus tetap jelas tanpa suara: teks besar, tanda (REM X, 1 UDARA, 2 KABEL), nomor lantai.
- Bahasa sehari-hari. Tanpa jokes kecuali diminta.

## Logika
- Satuan meter. Perempuan ±1,65 m, laki-laki ±1,78 m, lantai 3,6 m. Ukuran tidak berubah antarshot.
- Kaki menapak (`feet`), tangan menggenggam lewat `grip()` atau menempel lewat `lay()`. Jangan menaruh tangan dengan kira-kira.
- Jatuh bebas = badan, rambut, dan benda ikut melayang. Saat melambat = kaki kembali menapak.
- Catat kondisi tokoh: `BETTY` bersih + topi -> `AFTER` kotor, topi lepas -> `WRAP` perban di kepala dan lengan yang sama.
- Kalau ada klaim yang belum pasti, naskah memakai "diduga".

## Anatomi (WAJIB dikerjakan sebelum video 002)
Masukan pemilik kanal setelah video 001: anatomi manusia perlu diperbaiki. Kerjakan di `engine/character.js`:
- Bahu: sekarang terlihat seperti bola yang ditempel. Sambungkan bahu, dada, dan lengan jadi satu permukaan.
- Leher: terlalu panjang dan lurus. Pendekkan, beri otot yang melebar ke bahu.
- Lengan dan kaki: terlalu seperti tabung. Beri bentuk lengan atas, siku, lengan bawah, paha, lutut, betis, pergelangan.
- Badan: beri tulang rusuk, pinggang, dan panggul yang jelas, juga lipatan baju di siku, pinggang, dan lutut.
- Tangan: beri ruas jari, buku jari, dan telapak yang lebih tebal; jari mengikuti bentuk benda yang dipegang.
- Wajah dan rambut: rahang dan pipi lebih halus, rambut jangan seperti helm.
- Gerak: berat badan pindah, bahu dan pinggul ikut berputar saat berjalan.
- Uji dulu: gambar tampak depan, samping, belakang, duduk, jongkok, dan menggenggam. Tunjukkan ke pemilik kanal sebelum membuat shot.

## Batas
- Karakter, naskah, dan desain orisinal. Tidak meniru karakter atau naskah kanal lain.
- Tokoh nyata digambar dengan hormat: tanpa darah, tanpa menyorot benturan pada tubuh.

## Jebakan yang sudah ketemu
- Kerah, perban, rok bisa tembus badan: cek dari dekat di 1080.
- Rok saat duduk harus tertutup (`pf` di pose menutup ujungnya).
- Lampu lorong tidak punya bayangan, jadi jangan ditaruh di dalam ruang kabin.
- Tanda di layar jangan menutup wajah; teks di y=1395 dari 1920.
