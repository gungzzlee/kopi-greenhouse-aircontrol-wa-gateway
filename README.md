# Kopi Greenhouse AirControl — WhatsApp Gateway

Layanan HTTP lokal berbasis Node.js, Express 5, dan `@whiskeysockets/baileys` untuk mengirim OTP WhatsApp bagi `kopi-greenhouse-aircontrol-web`.

## Menjalankan Gateway

```bash
cd D:\Projects\IQACS\kopi-greenhouse-aircontrol-wa-gateway
npm install
npm start
```

Saat pertama kali dijalankan (ketika folder `session_auth/` belum ada), masukkan nomor WhatsApp pengirim di terminal untuk mendapatkan **Kode Pairing**, lalu tautkan lewat WhatsApp HP (**Perangkat Tertaut → Tautkan Perangkat → Tautkan dengan nomor telepon saja**).

## Endpoint

- `POST http://localhost:3000/api/send-otp`
  - Body JSON: `{ "phone": "081234567890", "message": "Kode OTP Anda..." }`
