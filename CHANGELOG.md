# Changelog

Semua perubahan penting pada panel Rensth dicatat di sini, satu bagian `##` per update.
Entri terbaru ada di paling atas.

Setelah menambah entri baru, kirim daftar update ke Discord dengan:

```bash
php artisan rensth:notify-update
```

Gunakan `--dry-run` untuk melihat payload sebelum dikirim.

## 2026-12-30 - Dompet Rcoin, billing per jam, dan perbaikan checkout

- **Dompet Rcoin**: setiap akun sekarang punya saldo Rcoin yang bisa di-top up lewat QRIS (minimal Rp1.000) di menu **Billing → Rcoin**. Saldo dipakai untuk membuat server baru, memperpanjang, dan membayar tagihan per jam.
- **Billing per jam**: server aktif ditagih tiap jam dari saldo (harga bulanan ÷ 720 jam, jadi paket Rp3.000/bulan = Rp4,17/jam untuk 1 GB). Masa aktif server otomatis diperpanjang selama saldo cukup; kalau saldo habis, server disuspend sampai di-top up. Berlaku untuk semua produk.
- Checkout sekarang punya tombol **Bayar dengan Rcoin** di samping pembayaran QRIS jika saldo mencukupi; kalau belum, muncul tautan cepat ke halaman top up.
- Riwayat saldo menampilkan setiap top up, pembelian, perpanjangan, dan potongan per jam.
- **Perbaikan checkout**: membuat pesanan QRIS tidak lagi gagal dengan "unexpected error" karena variabel halaman pembayaran dipakai sebelum diisi.
- Menu admin sekarang punya kotak pencarian untuk menyaring menu dengan cepat.

## 2026-12-30 - Diskon persen per produk dan perbaikan statistik server

- Form **create/edit produk** di **Admin → Billing → Categories** sekarang punya kolom **Discount (%)** (0-99). Diskon otomatis berlaku ke harga bulanan dan tahunan, dengan pratinjau harga setelah diskon.
- Harga diskon dipakai konsisten di toko, checkout, perpanjangan, upgrade, tagihan server, dan ringkasan admin. Kode diskon tetap bisa ditumpuk di atas diskon produk.
- Toko menampilkan badge `-X%` dan harga asli dicoret; tabel produk admin juga menampilkan harga setelah diskon.
- **Dashboard**: kartu CPU/Memory di daftar server tidak lagi nyangkut di `100%`. Angka yang tampil sekarang adalah pemakaian asli (misalnya `196.6% / 50%` dan `700 MiB / 512 MiB`), sama seperti di halaman konsol server; batang grafiknya tetap penuh saat pemakaian melewati batas paket.

## 2026-12-30 - Perbaikan halaman Orders

- **Billing → Orders** tidak lagi error: dua komponen di halaman itu (kartu ringkasan dan komponen halaman utamanya) memakai fungsi terjemahan tanpa menyiapkannya, yang membuat seluruh halaman gagal dimuat. Keduanya sudah diperbaiki dan halaman sudah diuji langsung di browser headless tanpa error.

## 2026-12-30 - Terjemahan menyeluruh antarmuka

- Label bersama sekarang otomatis diterjemahkan: judul tombol, judul tabel, judul kotak/konten, dialog, dan form (termasuk yang di area admin). Kamu tidak perlu lagi membuka tiap halaman untuk mencari teks Inggris yang tersisa.
- Kamus Bahasa Indonesia ditambah ratusan entri (menu admin, database, cadangan, jadwal, berkas, pengguna, peran, API, webhook, dan pengaturan).
- Riwayat pesanan otomatis diperbarui tiap 30 detik selama ada pesanan yang menunggu pembayaran, jadi status QRIS berubah tanpa memuat ulang halaman.

## 2026-12-30 - Riwayat pesanan, logo Rensth, dan terjemahan tambahan

- **Riwayat pesanan**: pesanan yang belum dibayar sekarang punya tombol **Lanjutkan pembayaran** (membuka lagi halaman QRIS/pembayaran) dan **Batalkan**. Jadi kalau tab pembayaran tidak sengaja tertutup, kamu bisa kembali dari **Billing → Orders**.
- Checkout menyimpan tautan halaman pembayaran di pesanan, dan teks "pembayaran dengan Stripe" diganti menjadi halaman pembayaran yang aman (QRIS atau Stripe sesuai konfigurasi).
- **Dashboard**: memperbaiki teks "Selamat datang kembali, :name" yang muncul mentah. Sekarang nama pengguna benar-benar ditampilkan. Teks "Panel online" yang sebelumnya tampil sebagai kode `t('Panel online')` juga diperbaiki.
- **Logo**: logo Rensth baru dipasang di sidebar, favicon, dan pengaturan panel (menggantikan avatar GitHub lama).
- **ToS/Privacy di menu admin**: kolom URL di **Admin → Billing** sekarang menampilkan nilai yang tersimpan, menerima path internal (`/account/billing/terms`, `/account/billing/privacy`) maupun URL eksternal, dan diberi keterangan.
- Terjemahan Bahasa Indonesia ditambah untuk toko, checkout, ringkasan pesanan, status pesanan, konsol server (grafik, dialog edit/instal ulang, kontrol daya), dashboard, dan navigasi server.

## 2026-12-30 - Dua bahasa, Resource Guard di menu admin, dan perbaikan konsol

- Panel kini mendukung dua bahasa: **English** dan **Bahasa Indonesia**. Bahasa bisa dipilih di **Account → Language**, atau dibiarkan **Otomatis** mengikuti lokasi IP pengunjung (Cloudflare) dan bahasa browser.
- Menambahkan terjemahan backend (`resources/lang/id`) dan frontend (`resources/scripts/i18n`), mencakup menu navigasi, halaman masuk/daftar, dashboard, konsol server, dan checkout.
- Pengaturan **Resource Guard** (aktif, ambang batas, jumlah pemeriksaan, cooldown) sekarang tersedia di **Admin → Settings → General**, tidak hanya lewat environment variable.
- Kartu statistik server diperbesar dan ditata ulang (2 kolom di tablet, 3 di layar lebar) agar tidak mepet; alamat server tetap terblur dan otomatis terseleksi saat diklik.
- Nginx sekarang mem-proxy `/api/system` ke Wings sehingga daftar lokasi muncul di halaman checkout.
- Branding: sisa nama Jexpanel/Jexactyl diganti menjadi Rensth di seluruh repo, termasuk README, nama paket composer/npm, dan workflow.

## 2026-12-30 - Kartu statistik server, sensor alamat, dan resource guard

- Kartu statistik di konsol server (Address, Uptime, CPU Load, Memory, Disk) sekarang benar-benar menampilkan nilainya; sebelumnya teks mengecil sampai tak terlihat karena `useFitText`.
- Alamat server disensor (blur) dan baru terbuka saat diklik.
- Menambahkan kartu **Bandwidth** (↓ rx · ↑ tx) di samping CPU, RAM, dan Disk.
- **Resource guard**: command `rensth:resource-guard` berjalan tiap menit. Server yang CPU atau RAM-nya melewati 85% limit selama 2 pemeriksaan berturut-turut otomatis di-restart, dengan cooldown 10 menit agar tidak restart berulang. Di bawah 85% tidak ada tindakan.
- Ambang batas bisa diatur lewat `RESOURCE_GUARD_ENABLED`, `RESOURCE_GUARD_THRESHOLD`, `RESOURCE_GUARD_CHECKS`, dan `RESOURCE_GUARD_COOLDOWN` (`config/modules/guard.php`).

## 2026-12-30 - Halaman Updates di panel

- Menambahkan halaman **Updates** di admin (`/admin/updates`) yang menampilkan daftar update dari `CHANGELOG.md`.
- Endpoint baru `GET /api/application/updates` beserta `ChangelogService` yang dipakai bersama oleh halaman dan command notifikasi.
- `rensth:notify-update` sekarang memakai parser yang sama dengan halaman Updates.

## 2026-12-30 - Rebuild UI, halaman legal, dan notifikasi update

- Rebuild frontend dari sumber dengan konfigurasi hemat memori, bukan menambal aset minified.
- Desain sistem baru: font Inter/Sora, permukaan glass, hairline border, dan aksen crimson `#dc2626` yang tetap mengikuti pengaturan tema admin.
- Halaman login/daftar/reset password didesain ulang menjadi layout dua kolom dengan panel brand Rensth.
- Dashboard dirapikan: sapaan pengguna, indikator panel online, jumlah server dari total pagination, dan kartu server yang lebih bersih.
- Perbaikan status dashboard: titik status server offline sekarang punya warna, dan persentase memori tidak lagi rusak saat limit server unlimited.
- Menambahkan halaman **Terms of Service** dan **Privacy Policy** di `/account/billing/terms` dan `/account/billing/privacy`.
- Teks legal di halaman billing dan checkout sekarang menuju halaman tersebut lewat `LegalLink` (navigasi internal tanpa reload halaman).
- Branding Rensth: favicon baru (tile merah dengan huruf R), manifest, pinned tab, dan penggantian sisa teks Jexactyl/Pterodactyl di UI.
- Menambahkan command `rensth:notify-update` untuk mengirim daftar update terbaru ke Discord melalui webhook.
