# Scanner Registrasi Kunci Kamar

Halaman web scanner untuk tablet panitia. Peserta menunjukkan QR dari WhatsApp/email, panitia scan, nama dan nomor kamar muncul besar, panitia menekan **Serahkan Kunci**, lalu status serta tanggal/jam check-in tercatat otomatis di Google Sheets.

## Arsitektur

- `index.html` — halaman scanner (hosting: GitHub Pages). Kamera tablet membaca QR di halaman ini.
- Google Apps Script Web App — backend API (`list`, `lookup`, `checkin`) yang membaca/menulis Google Sheets.
- Google Sheet “Mockup Registrasi Kunci Kamar — Dummy 5 Peserta” — data peserta, status kunci, tanggal/jam check-in, tab Ringkasan.

Halaman scanner sengaja tidak ditaruh di Google Sites/Apps Script karena kamera diblokir di frame Google. Cloudflare juga tidak dipakai.

## Deploy ke GitHub Pages

1. Buat repository GitHub baru, misalnya `scanner-kunci-kamar` (public).
2. Upload `index.html` ini ke root repository.
3. Buka **Settings → Pages**, pilih branch `main`, folder `/ (root)`, lalu Save.
4. Tunggu sebentar, alamatnya menjadi `https://<username>.github.io/scanner-kunci-kamar/`.
5. Buka alamat itu di tablet, tap **Mulai Kamera**, izinkan akses kamera.
6. Tes scan QR peserta dummy dari kolom QR Code di Google Sheet.

## Catatan keamanan

- QR peserta hanya berisi ID acak, bukan nama/nomor kamar.
- Scan ulang QR yang sama ditolak dan menampilkan jam pengambilan kunci sebelumnya.
- Backend saat ini terbuka untuk pengujian dummy. Sebelum acara beneran, tambahkan kunci rahasia panitia / batasi akses, dan ganti data dummy dengan data peserta asli.
