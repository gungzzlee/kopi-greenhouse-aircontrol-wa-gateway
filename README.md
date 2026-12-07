# Kopi Greenhouse AirControl — WhatsApp Gateway

Layanan HTTP lokal berbasis **Node.js**, **Express 5**, dan **Baileys** untuk mengirimkan kode OTP WhatsApp secara otomatis bagi sistem **Kopi Greenhouse AirControl Web** (`kopi-greenhouse-aircontrol-web`).

---

## Preview Aplikasi

> *Tambahkan screenshot terminal saat gateway berjalan atau contoh respons API di sini.*
>
> ```markdown
> ![Preview WhatsApp Gateway](./docs/preview.png)
> ```

---

## Video Demo

Tonton demo integrasi dan penggunaan aplikasi di YouTube:

- [Tonton Video Demo di YouTube](https://youtube.com/watch?v=YOUR_VIDEO_ID) *(ganti dengan link video YouTube Anda)*

---

## Fitur Utama

- **REST API Pengiriman OTP (`POST /api/send-otp`)** — Endpoint HTTP sederhana untuk mengirim pesan teks/OTP ke nomor WhatsApp tujuan.
- **Autentikasi Pairing Code** — Menautkan perangkat WhatsApp menggunakan kode pairing 8 digit (tanpa perlu memindai QR Code) dan menyimpan sesi secara persisten di folder `session_auth/`.
- **Normalisasi Nomor Telepon Otomatis** — Membersihkan karakter non-angka dan mengonversi awalan `08xxx` menjadi format internasional `628xxx` secara otomatis.
- **Auto-Reconnect** — Terhubung ulang secara otomatis apabila koneksi WhatsApp terputus (kecuali jika sesi telah *logged out*).
- **Konfigurasi Port Fleksibel** — Mendukung pengaturan port melalui environment variable `PORT` (default: `3000`).

---

## Teknologi yang Digunakan

| Teknologi | Versi | Kegunaan |
| :--- | :--- | :--- |
| [Node.js](https://nodejs.org/) | ESM (`type: module`) | Runtime JavaScript |
| [Express](https://expressjs.com/) | `^5.2.1` | HTTP server & routing API |
| [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys) | `^7.0.0-rc14` | Klien WhatsApp Web berbasis WebSocket |
| [@hapi/boom](https://hapi.dev/module/boom/) | `^10.0.1` | Penanganan status error koneksi |
| [Pino](https://getpino.io/) | `^10.3.1` | Logger ringan untuk Baileys |
| [qrcode-terminal](https://github.com/gtanner/qrcode-terminal) | `^0.12.0` | Utilitas QR code terminal |

---

## Cara Instalasi & Menjalankan

### 1. Prasyarat
- **Node.js** (disarankan v18 atau lebih baru)
- **npm**
- Akun WhatsApp aktif sebagai nomor pengirim

### 2. Instalasi

```bash
git clone https://github.com/gungzzlee/kopi-greenhouse-aircontrol-wa-gateway.git
cd kopi-greenhouse-aircontrol-wa-gateway
npm install
```

### 3. Konfigurasi Nomor Pengirim (Opsional)
Pada `server.js`, sesuaikan nomor WhatsApp pengirim pada variabel `phoneNumber` jika belum pernah melakukan pairing sebelumnya.

### 4. Menjalankan Server

```bash
npm start
```

Server akan berjalan di `http://localhost:3000` (atau sesuai nilai `PORT` pada environment variable).

Saat pertama kali dijalankan (ketika folder `session_auth/` belum ada), terminal akan menampilkan **Kode Pairing**:
1. Buka **WhatsApp** di HP Anda.
2. Masuk ke **Perangkat Tertaut** → **Tautkan Perangkat**.
3. Pilih **Tautkan dengan nomor telepon saja**, lalu masukkan kode pairing yang tampil di terminal.
4. Setelah terhubung, terminal akan menampilkan pesan `WhatsApp Gateway SIAP! Terhubung ke WhatsApp.`

---

## Dokumentasi API

### `POST /api/send-otp`

Mengirimkan pesan/kode OTP ke nomor WhatsApp tujuan.

**Request Body (`application/json`):**

```json
{
  "phone": "081234567890",
  "message": "Kode OTP Anda adalah 123456"
}
```

**Response Sukses (`200 OK`):**

```json
{
  "status": true,
  "message": "OTP terkirim."
}
```

**Response Error:**
- `400 Bad Request` — `phone` atau `message` tidak diisi.
- `503 Service Unavailable` — Gateway WhatsApp belum siap/terhubung.
- `500 Internal Server Error` — Gagal mengirim pesan.

---

## Lisensi

Proyek ini dilisensikan di bawah **Custom Non-Commercial License (Attribution Required)** — lihat file [LICENSE](./LICENSE) untuk detail lengkapnya.

- **Penggunaan Non-Komersial:** Hanya untuk keperluan pribadi, edukasi, referensi, atau portofolio. Tidak boleh digunakan untuk tujuan komersial tanpa izin tertulis dari pemegang hak cipta.
- **Atribusi Wajib:** Setiap penggunaan atau publikasi ulang wajib mencantumkan kredit kepada **Agung Kurniawan** beserta tautan ke repositori asli: https://github.com/gungzzlee/kopi-greenhouse-aircontrol-wa-gateway.
