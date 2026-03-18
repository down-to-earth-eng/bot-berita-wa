const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const axios = require('axios');

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        logger: pino({ level: 'silent' })
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) console.log('SCAN QR INI DI LOG RAILWAY!');
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('Bot Berhasil Terhubung!');
            
            // Set Timer Kirim Berita (Misal tiap 6 jam)
            setInterval(() => sendNews(sock), 6 * 60 * 60 * 1000);
        }
    });
}

async function sendNews(sock) {
    try {
        const res = await axios.get(`https://newsapi.org/v2/top-headlines?country=id&apiKey=API_KEY_ANDA`);
        const art = res.data.articles[0];
        const pesan = `*BERITA TERBARU*\n\n*${art.title}*\n\n${art.description}\n\nLink: ${art.url}`;
        
        const grupId = '1234567890@g.us'; // Ganti dengan ID Grup WA Anda
        await sock.sendMessage(grupId, { text: pesan });
    } catch (e) { console.log('Gagal ambil berita'); }
}

startBot();