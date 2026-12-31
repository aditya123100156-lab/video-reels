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

- Sebelum MP3 ada, durasi shot ditaksir otomatis dari panjang kalimat (`timing()` di `engine/kit.js`). Hitung kata naskah dulu: 60 detik butuh sekitar 150 kata.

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

## Karakter
- Gaya karakter = gaya Betty (video 001): kartun halus, mata besar, wajah dan rambut sederhana, baju polos. Pemilik kanal MENOLAK gaya realistis (otot, wajah realistis, kain kusut). Jangan dicoba lagi.
- Pakai `engine/person2.js` untuk video baru. `engine/character.js` hanya untuk video 001.
- Set jalan ruko siap pakai ada di `engine/set-jalan.js`.
- Yang diperbaiki dari Betty cuma anatomi: bahu miring dan menyatu, leher lebih pendek, bentuk lengan atas/bawah, lutut, betis, dan jari yang bertekuk per ruas.
- Pose tangan: relax, flat, splay, grip, point, hold, edge. Tangan harus menyentuh bendanya.
- Tokoh baru selalu diuji dulu (depan, samping, wajah, tangan, jongkok) berdampingan dengan Betty, lalu ditunjukkan ke pemilik kanal sebelum membuat shot.

- Gaya grafis bawaan: halus. Mode `--gaya ps2` ada, tapi hanya dipakai kalau diminta.
- Gambar harus cocok dengan kalimat: "di tengah mereka" berarti bendanya lewat di antara tokoh, bukan di depan kamera.
- Dua tokoh berhadapan di layar tegak: kamera minimal ±4,5 m supaya keduanya utuh.

## Batas
- Karakter, naskah, dan desain orisinal. Tidak meniru karakter atau naskah kanal lain.
- Tokoh nyata digambar dengan hormat: tanpa darah, tanpa menyorot benturan pada tubuh.

## Jebakan yang sudah ketemu
- Kerah, perban, rok bisa tembus badan: cek dari dekat di 1080.
- Rok saat duduk harus tertutup (`pf` di pose menutup ujungnya).
- Lampu lorong tidak punya bayangan, jadi jangan ditaruh di dalam ruang kabin.
- Tanda di layar jangan menutup wajah; teks di y=1395 dari 1920.
- `render.py video` butuh `--out` berakhiran `.mp4`. Kalau penyambungan gagal, bagian yang sudah jadi ada di `NAMA_parts/`.

## Gaya stickman (seri "di dunia ini...")
- Tokoh = gambar 2D bergaris TIPIS di dunia 3D, memakai `engine/stick.js`. Desain sendiri: kepala kotak-bulat krem, garis ungu tua, pipi peach, hidung kecil. JANGAN meniru tokoh kanal acuan.
- Tokoh selalu menghadap kamera (`face(cam)`), jadi kamera tidak boleh naik terlalu tinggi di atas mereka; untuk sudut dari atas, buat tokoh kecil dan jauh.
- Kamera terbang terus dari satu hal ke hal berikutnya, potongan sesedikit mungkin, skala berubah besar (benda dekat -> orang -> dari udara).
- Teks 1-2 kata sekali muncul (`export const gayaTeks='kata'`), kata kunci kuning.
- Naskah Indonesia maksimal ±190 kata untuk 68 detik (200-220 kata itu hitungan bahasa Inggris). Suara dibuat sedikit lebih cepat, hampir tanpa jeda.
- Pola cerita: kalimat pembuka aneh -> satu angka pasti -> ada yang meremehkan -> naik tiga kali -> penjelasan lewat pengalaman sehari-hari -> yang meremehkan kena batunya -> kejutan terbesar di kalimat terakhir.
- Papan, angka, dan benda besar yang terbaca supaya cerita jalan tanpa suara.
- Fakta nyata, tokoh dan dialog rekaan: tulis itu di caption.
- Garis luar tipis (pemilik kanal menolak garis tebal): atur lewat `GARIS`, `WAJAH`, `KAKI` di `engine/stick.js`, jangan dinaikkan lagi.
- Uji tokoh: `videos/_uji-stickman`.
- Tokoh video baru memakai `datar:1`: warnanya diatur `lit(0..1)`, 0 = biru di bayangan, 1 = terang. Nilainya dihitung dari `kena()` supaya cocok dengan cahaya di tanah.
- Kamera pakai `jalur(c,K)`, teks pakai `kata()` (keduanya di `engine/kit.js`).
- Lembah, rumah kayu, cermin, sorot cahaya, dan salju per musim ada di `videos/003-kota-tanpa-matahari/sets.js`.
- Benda yang disebut narasi harus sudah masuk gambar saat katanya diucapkan ("langit biru" = langit kelihatan).
- Tangan tokoh jangan menutupi mata: tangan di x ±0,36 atau lebih kalau setinggi kepala.
- Papan, kain, dan gambar datar harus `receiveShadow`, kalau tidak akan silau di tempat gelap.
- Render ulang satu shot: hapus `NAMA_parts/NN.mp4`, lalu jalankan perintah render yang sama.
- Lompatan pakai `lompat()` di `engine/stick.js` (ancang-ancang, ayunan tangan, kaki menekuk, mendarat meredam). Jangan pakai `sin` naik-turun: pemilik kanal bilang kaku.
- Video 004 (`videos/004-segenggam-beras`): kampung malam, kaleng jimpitan, kursi roda, warung, dan aliran beras jadi koin ada di `sets.js`. Video 003 dihentikan sementara oleh pemilik kanal, jangan dihapus.
- Tokoh difabel digambar sebagai orang yang mampu, bukan dikasihani. Kaki di pijakan, tangan memegang benda, wajah tidak tertutup benda.

## Landscape dan kampung (video 004)
- `export const layar='landscape'` di shots.js membuat gambar 16:9 (`--w 1920` = 1920x1080). Koordinat `hud` memakai 1920x1080.
- Latar mengikuti tingkat detail video referensi: tekstur dinding, rumput berhelai, kerikil, pohon berdaun, langit berawan, bayangan matahari tegas. Semua ada di `engine/kampung.js` (`siang`, `pagi`, `sore`, `malam`). Jangan kembali ke latar polos.
- Efek suara ditulis per shot di `sfx:[[detik,'nama',keras]]` dan `amb`, lalu `engine/suara.py VIDEO DURASI.json KELUAR [narasi.mp3]`.
- Kamera jangan lewat di x umbul-umbul (tiang di x = -28+9,6j) pada tinggi 3-5 m.
- Orang yang disebut narasi harus ada di gambar.
- 960x540 butuh sekitar 1 detik per gambar.
- Video 004 tanpa penjelasan ayat atau Al-Qur'an (permintaan pemilik kanal). Juga tanpa perumpamaan beras jadi pahala: berasnya dijual, uangnya diberikan ke penyandang disabilitas.
- Video 004: di naskah dan layar jangan sebut "jimpitan" atau "Jawa" (permintaan pemilik kanal). Pakai "sedekah beras" dan "di kampung ini".
- Video landscape: tutup dengan kalimat UTUH dan jeda sebentar. Kalimat menggantung (loop) hanya untuk video tegak Reels/Shorts.
- Video ilustrasi cukup ±30 detik dan langsung ke inti (permintaan pemilik kanal). `shots.js` = versi pendek, `shots-panjang.js` = versi panjang.
- Tanpa `waktu.json`, `shots.js` 004 memakai durasi shot apa adanya; kalau ada, mengikuti narasi.

## Teknik grafis = STANDAR SEMUA VIDEO BERIKUTNYA (permintaan pemilik kanal)
Enam teknik ini wajib dipasang di setiap video baru, tanpa perlu diminta lagi: noise displacement / procedural modelling, instanced foliage, PBR materials, shadow mapping, water shader, volumetric light.
- Set kampung: panggil `kampung()`, keenamnya langsung terpasang.
- Set baru: ambil fungsinya dari `engine/alam.js`, lalu tiru pemasangan di akhir `engine/kampung.js` (bayangan 4096, `c.sebelum` untuk pantulan air, `c.vol` untuk cahaya volumetrik). `sungaiX`, `tinggi`, dan `tanahGeo` khusus bentuk kampung, jadi buat versi sendiri untuk tempat lain.
- Kalau tempatnya tidak punya tanaman atau air (misalnya dalam ruangan), jangan dipaksakan: cukup teknik yang masuk akal, dan sebutkan ke pemilik kanal mana yang tidak dipakai.
- Cek sebelum render: enam teknik terlihat di gambar, wajah tidak pucat karena kabut, garis tokoh tetap tipis.
- Noise displacement: `kerut()`, `batu()`, `tinggi()` (tanah + alur sungai), genteng `detail:1`.
- Foliage instan: rumput 42 ribu helai, bunga, daun kartu; bergoyang lewat `angin()`.
- PBR: `timbul(mat,kuat,[halus,kasar])` membuat normal map dan roughness map dari tekstur; peta lingkungan dari langit.
- Shadow mapping 4096 PCF, dipakai juga oleh air dan cahaya volumetrik.
- Air: `bahanAir()` + `pemantul()` (pantulan planar). Sungai di x=`sungaiX(z)`, genangan di jalan.
- Cahaya volumetrik: `c.vol` (matahari lewat shadow map, lampu analitik). `vol` di opsi `kampung()` untuk menebalkan, `arah` untuk matahari dari belakang.
- Kabut lampu jangan sampai memucatkan wajah (kl sekitar 0,013).
- 960x540 sekitar 1,5-2 detik per gambar.
- `shots-8detik.js` = versi 8 detik satu adegan (`--file shots-8detik.js`), permintaan pemilik kanal. Narasi harus berekspresi: petunjuk gaya dan tanda ekspresi ditulis di naskah.
- Tujuan uangnya: KEPERLUAN penyandang disabilitas (kursi roda, tongkat putih, kruk, alat bantu dengar), bukan sekadar uang diserahkan.
- Versi 8 detik TANPA subtitle, caption, atau label di layar (permintaan pemilik kanal): `export const tanpaTeks=true`.
- `shots-evolusi.js` = versi pilihan terbaru: evolusi beras -> sekarung -> uang -> amplop "Untuk Disabilitas" -> diserahkan langsung oleh pengurus, 16 detik, tanpa subtitle. Benda utama selalu di tengah layar; bentuk baru harus tampil jelas minimal 0,7 detik sebelum berubah lagi; asap tipis saja.
- Bentuk pemberian = AMPLOP (permintaan pemilik kanal), bukan koin terbang. Penerima sudah memakai alat bantunya sejak awal. Benda yang masuk ke wadah dicek per gambar supaya tidak menembus panel depan.
- Amplop diserahkan LANGSUNG dari tangan pengurus (Bu Rini) ke tangan penerima, tidak terbang (permintaan pemilik kanal). Saat serah terima: jarak 1,1 m, amplop di depan badan, kedua tangan memegang sebelum pengurus melepas. Tokoh berjalan utuh di layar, jangan dipindah diam-diam.

## Gaya sinema (video 005 dan seterusnya, meniru gaya 3 video referensi pemilik kanal)
- Tokoh: `engine/toon.js`. Kepala bulat putih gading, mata titik, rambut gelap mengilap, lengan & tangan hitam, garis hitam `GARIS=.0185` dengan pinggiran cahaya (`rim`) seperti stiker. Tokoh, baju, dan cerita dibuat sendiri; jangan pakai tokoh, merek, atau naskah dari video referensi.
- Kamera: `look.dof={f:jarak,a:kuat}` latar kabur, `look.gerak` kabur gerak, `look.zoom` saat benturan. Kamera rendah, ngebut lalu mengerem. Subjek jauh (monster gunung): `a` 3-5 supaya tidak ikut kabur.
- Suasana: `kampung(c,'emas'|'gelap'|'hujan'|'malam'|'sore')`, bisa berubah di tengah shot dengan `D.ubah('gelap',k)`. Hari terang = keemasan, tegang = biru gelap, haru = kembali emas.
- Potongan 1-3 detik. Teks satu kata (`gayaTeks='sinema'`, `satuKata()`), Poppins putih garis hitam; kalau menutupi wajah geser dengan `ty`.
- Pola cerita: aturan dunia yang aneh -> tiga contoh makin besar -> tokoh yang merasa aman -> ancaman terbesar + satu pertanyaan (label terbalik) -> semua jawaban salah -> balik arah -> jawaban yang sudah punya petunjuk sejak awal -> penutup utuh.
- Benda yang ditanya harus kelihatan sejak awal (label "?") dan baru dijawab menjelang akhir.
- Tangan di dekat kepala: pakai `front:[0,0]` supaya wajah tidak tertutup.
- Monster: `engine/monster.js` (badan nota). Skala .05 = kucing, .6 = rumah, 6 = gunung. Efek: `engine/efek.js`.
- Suara: `engine/suara_sinema.py VIDEO DURASI.json KELUAR [narasi.mp3]`, musik tegang lalu hangat, hening sebelum benturan besar.
- 540x960 sekitar 2,3 detik per gambar. Di x tertentu ada tiang (listrik: -31, -10.2, 10.4, 31.6; umbul-umbul: -28+9.6j di z .2 dan +4 di z 5.4), cek supaya tidak menutupi tokoh.
- Narasi: dibuat lewat connector ElevenLabs (`creative_generate_speech`, model `eleven_v4`, suara Reyy `wMKUNhmaI6q0edIyjs4l`), petunjuk emosi dalam [kurung], `[pause]` antarkalimat. Status hasilnya memberi waktu tiap kata. Shell tidak bisa mengunduh dari ElevenLabs, jadi pemilik kanal yang mengirim MP3-nya.
- `videos/005.../pasang_narasi.py NARASI.mp3 KELUAR.wav` menaruh tiap kalimat di adegannya dan menulis `waktu.json`; adegan yang tidak berubah panjang tidak perlu digambar ulang. Buat narasi SEBELUM render supaya cukup sekali render.
- Jangan menunggu proses dengan `pgrep -f` memakai kata yang juga ada di perintah penunggunya sendiri.
- Render cuma memakai satu inti prosesor. Jalankan DUA proses sekaligus dengan `--shots` berbeda dan `--out` berbeda, lalu gabungkan bagiannya; waktunya jadi separuh. Ukuran final yang disetujui: 720x1280 24 fps (`--w 720 --crf 16`).

## Foto profil
- `videos/_profil/shots.js`: tokoh utama setengah badan, latar kampung 3D yang diburamkan (permintaan pemilik kanal, bukan latar polos). Latar harus tetap terbaca sebagai kampung: langit, atap, pohon kelapa; buram secukupnya (`a:22,m:12`). Render `--w 1080`, potong persegi di tengah, cek sebagai lingkaran di 110 dan 44 px.

## Video 006 (Tiap Bohong, Rumahmu Tenggelam)
- `LAHAN` di `engine/kampung.js`: `kosong` = lahan tanpa rumah bawaan, `dalam(i,baris)` = rumah latar tenggelam berapa meter. Diatur SEBELUM `kampung()` pertama (lihat `set.js`).
- `set.js`: `rumahTurun()` (rumah yang bisa amblas), `gundukTanah()`, `lubangAtap()`, `sandal()` 3D, `ruangan()` (dalam rumah bawah tanah: dinding penuh tulisan, sinar dari lubang), foto, bungkus nasi, tas, amplop.
- Lengan terangkat: `bL:1, bR:-1` supaya siku ke luar dan tidak menutupi wajah. Tangan turun: `bL:-1, bR:1`.
- `K2:[[detik, jalur]]` = potongan kamera di dalam satu shot.
- Close-up tokoh berdiri: `px` di atas 650 harus disertai `dasar`, kalau tidak rambutnya terpotong rata.
- Musik per video ditulis di `musik.json`, dipakai lewat `engine/suara_sinema.py ... --musik musik.json`. Suara baru: amblas, krek, genteng, kruk, kertas, bisik.
- Kejutan cerita jangan mengulang video sebelumnya (005 = Ibu, 006 = Bapak).
- Narasi memakai kredit ElevenLabs pemilik kanal: kirim naskah dan pratinjau dulu, sebutkan biayanya, buat setelah disetujui.

## Fokus dan blur (permintaan pemilik kanal: blur jangan mengganggu)
- Jangan menebak jarak fokus. Di video 006 fokusnya otomatis: semua tokoh (`c.tokoh`) dan titik `tajam:[[x,y,z]]` per adegan selalu tajam (`look.dof={f,f2,a:9,m:6.5,md:5}`), hanya latar jauh yang kabur tipis. Tokoh pinggir yang boleh kabur ditandai `latar=1`.
- Petunjuk cerita (sandal, atap, tulisan dinding) harus selalu masuk `tajam`.
- Kabur gerak kamera `gerak` paling besar .22 dan tidak mengenai zona tajam.
