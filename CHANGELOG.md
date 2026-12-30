# Changelog

Semua perubahan penting pada panel Rensth dicatat di sini, satu bagian `##` per update.
Entri terbaru ada di paling atas.

Setelah menambah entri baru, kirim daftar update ke Discord dengan:

```bash
php artisan rensth:notify-update
```

Gunakan `--dry-run` untuk melihat payload sebelum dikirim.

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
