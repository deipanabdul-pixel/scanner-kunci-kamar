# Scanner Registrasi Kunci Kamar

Halaman web scanner untuk tablet panitia (kamera depan, layar menghadap peserta). Peserta menunjukkan QR dari WhatsApp/email, peserta memasin QR ke kotak kamera, lalu muncul nama karyawan, NIK, kode area marketing, nomor kamar besar, dan status ketersediaan kunci (Ada/Belum ada). Kalau kunci Ada, panitia menekan **Serahkan Kunci** dan tanggal/jam ambil kunci tercatat otomatis di Google Sheets. Kalau kunci Belum ada, tombol serah kunci tidak aktif.

## Data di Google Sheets

Bagian 1 diinput manual oleh admin:
- NIK
- Nama Karyawan
- Kode Area Marketing (A1–H5)
- Nomor Kamar
- Ketersediaan Kunci (Ada/Belum ada) — diupdate berkala mengikuti kunci yang datang dari hotel

Bagian 2 otomatis:
- ID QR dibuat otomatis setelah NIK, nama, kode area, dan nomor kamar lengkap
- QR Code terisi otomatis setelah bagian 1 lengkap
- Status Ambil Kunci, Tanggal Ambil Kunci, Jam Ambil Kunci, dan Waktu Ambil Kunci terisi otomatis setelah QR di-scan dan kunci diserahkan

Update data peserta cukup di Google Sheets. Halaman scanner mengambil data terbaru saat dibuka / tombol Muat ulang data ditekan. GitHub hanya perlu diubah kalau tampilan/fitur scanner berubah.

## Arsitektur

- `index.html` — halaman scanner (GitHub Pages). Kamera tablet membaca QR di halaman ini.
- `Code.gs` — Google Apps Script backend API (`list`, `lookup`, `checkin`) + auto-generate ID QR saat bagian 1 lengkap + penolakan serah kunci kalau ketersediaan Belum ada / sudah diambil.
- Google Sheet — data karyawan, ketersediaan kunci, pencatatan ambil kunci, tab Ringkasan.

Halaman scanner sengaja tidak ditaruh di Google Sites/Apps Script karena kamera diblokir di frame Google. Cloudflare juga tidak dipakai.

## Catatan keamanan

- QR peserta hanya berisi ID acak, bukan NIK/nama/nomor kamar.
- Scan ulang QR yang sama ditolak dan menampilkan jam pengambilan kunci sebelumnya.
- Backend saat ini terbuka untuk pengujian dummy. Sebelum acara beneran, tambahkan kunci rahasia panitia / batasi akses, dan ganti data dummy dengan data karyawan asli.
