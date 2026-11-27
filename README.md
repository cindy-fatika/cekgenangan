# CekGenangan — Prototype untuk User Testing Q3.06

Website statis (HTML, CSS, JavaScript, Bootstrap 5, Leaflet, OpenStreetMap, LocalStorage).
Tidak perlu XAMPP, PHP, database, atau `npm install`. Butuh koneksi internet (peta, Bootstrap, dan Leaflet diambil dari internet).

**Semua laporan awal adalah data simulasi, bukan kondisi jalan sebenarnya.**

## 1. Membuka di VS Code

1. Ekstrak `cekgenangan-web.zip`.
2. VS Code: **File > Open Folder**, pilih folder `cekgenangan-web` (yang berisi `index.html`).
3. Tekan **F5** (atau Run and Debug > **Buka CekGenangan di Chrome**). Chrome langsung terbuka, tanpa localhost.

Klik dua kali `index.html` juga bisa. Bila suatu saat peta kosong saat dibuka seperti ini, pasang ekstensi **Live Server** lalu klik kanan `index.html` > **Open with Live Server**.

## 2. Susunan file

| File | Isi |
|---|---|
| `index.html` | Kerangka halaman, menu, footer |
| `css/desain.css` | Tampilan dari desain Figma |
| `css/tambahan.css` | Penyesuaian untuk Bootstrap, peta, foto, formulir |
| `js/data.js` | **Data simulasi**, kategori, filter, validasi |
| `js/app.js` | Semua halaman dan interaksi |
| `img/` | Ikon dan ilustrasi simulasi |
| `tests/test.js` | Uji logika: `node tests/test.js` |

Mengubah data simulasi: edit daftar `SEED` di `js/data.js`.
Koordinat berasal dari OpenStreetMap, **kecuali S07 (gerbang belakang ITS) yang masih perkiraan**. Periksa titiknya di peta sebelum pengujian.
Jalan Hang Tuah tidak dimasukkan: hasil pencarian OpenStreetMap berada di Surabaya utara, jauh dari ITS.

## 3. Daftar periksa

- [ ] Beranda terbuka, dua tombol utama berpindah halaman
- [ ] Peta dan 7 penanda tampil; penanda bisa diklik; "Lihat Detail" membuka detail
- [ ] Pencarian dan filter bekerja di halaman Peta dan Laporan
- [ ] "Lokasi saya" meminta izin browser
- [ ] Kirim formulir kosong: muncul pesan kesalahan
- [ ] Klik peta pada formulir: latitude dan longitude terisi
- [ ] Pilih foto: pratinjau tampil
- [ ] Kirim laporan: muncul notifikasi, laporan ada di daftar dan peta
- [ ] Muat ulang halaman: laporan masih ada
- [ ] Coba di HP

## 4. Untuk sesi pengujian

- Laporan disimpan **hanya di browser perangkat peserta** (LocalStorage). Laporan tidak muncul di perangkat lain.
  Ambil bukti lewat rekaman layar, tangkapan layar, atau formulir feedback.
- Bila beberapa peserta memakai satu perangkat, pakai jendela **Incognito/Private** baru untuk tiap peserta, lalu tutup setelah selesai.

## 5. Deployment (link publik)

### Cara A — Netlify tanpa GitHub (paling mudah)

1. Buat akun/masuk di <https://app.netlify.com>.
2. Buka <https://app.netlify.com/drop>.
3. Seret **folder** `cekgenangan-web` (hasil ekstrak) ke halaman itu.
4. Netlify memberi alamat `https://....netlify.app`. Nama bisa diubah di pengaturan situs.
5. Memperbarui: buka situsnya > tab **Deploys** > seret folder yang sudah diubah. Alamatnya tetap.

### Cara B — GitHub + Vercel atau Netlify

1. Buat repository baru kosong di <https://github.com/new>.
2. Di terminal VS Code (folder `cekgenangan-web`), jalankan satu per satu:

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Prototype CekGenangan"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/NAMA-AKUN/NAMA-REPO.git
```

```powershell
git push -u origin main
```

3. Vercel: <https://vercel.com/new> > pilih repository > Framework Preset **Other** > tanpa build command > **Deploy**.
   (Netlify: **Add new site > Import an existing project**, build command kosong, publish directory `.`)
4. Memperbarui: `git add .`, `git commit -m "Perbaikan"`, `git push`. Hosting men-deploy ulang otomatis.

### Menguji link publik

Buka link di jendela Incognito (tanpa login) dan di HP memakai data seluler. Bila diminta login atau password, matikan proteksi akses di pengaturan hosting. Ulangi daftar periksa di bagian 3.
