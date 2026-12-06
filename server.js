import express from 'express';
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import pino from 'pino';
import readline from 'readline';

const app = express();
app.use(express.json());

let sock = null;
let rl = null;

function askQuestion(text) {
    if (!rl) {
        rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }
    return new Promise((resolve) => rl.question(text, resolve));
}

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('session_auth');
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'error' }),
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    });

    // Jalankan pairing code jika belum pernah login
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                let phoneNumber = '6281331640909';

                // Normalisasi: buang karakter selain angka
                phoneNumber = String(phoneNumber).replace(/[^0-9]/g, '');

                // Ubah 08xxx menjadi 628xxx
                if (phoneNumber.startsWith('0')) {
                    phoneNumber = '62' + phoneNumber.slice(1);
                }

                console.log(`\nMeminta kode pairing untuk nomor: ${phoneNumber}...`);
                const code = await sock.requestPairingCode(phoneNumber);

                console.log('\n=======================================');
                console.log(`KODE PAIRING ANDA: ${code}`);
                console.log('=======================================');
                console.log('Buka WA di HP > Perangkat Tertaut > Tautkan Perangkat > Tautkan dengan nomor telepon saja.\n');
            } catch (err) {
                console.error('Gagal mendapatkan Pairing Code:', err.message);
                console.log('Silakan restart server dan coba lagi.');
            }
        }, 3000);
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'close') {
            const shouldReconnect =
                (lastDisconnect?.error instanceof Boom) &&
                lastDisconnect.error.output?.statusCode !== DisconnectReason.loggedOut;

            console.log('Koneksi terputus, mencoba koneksi ulang:', shouldReconnect);
            if (shouldReconnect) {
                connectToWhatsApp();
            }
        } else if (connection === 'open') {
            console.log('\nWhatsApp Gateway SIAP! Terhubung ke WhatsApp.');
            if (rl) {
                rl.close();
                rl = null;
            }
        }
    });
}

app.post('/api/send-otp', async (req, res) => {
    const { phone, message } = req.body;

    if (!sock) {
        return res.status(503).json({ status: false, message: 'Gateway belum siap.' });
    }

    if (!phone || !message) {
        return res.status(400).json({ status: false, message: 'Phone dan message wajib diisi.' });
    }

    try {
        let formattedPhone = String(phone).replace(/[^0-9]/g, '');
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '62' + formattedPhone.slice(1);
        }
        const jid = `${formattedPhone}@s.whatsapp.net`;

        await sock.sendMessage(jid, { text: message });

        return res.json({ status: true, message: 'OTP terkirim.' });
    } catch (error) {
        console.error('Gagal kirim pesan:', error);
        return res.status(500).json({ status: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server API berjalan di http://localhost:${PORT}`);
    connectToWhatsApp();
});
