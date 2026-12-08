
const { cmd } = require('../command');
const axios = require('axios');

const FOOTER = '\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

cmd({
    pattern: 'video',
    alias: ['mp4', 'vid'],
    desc: 'Download an authorized video URL',
    category: 'download',
    react: '🎬',
    use: '.video https://example.com/video.mp4',
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const input = (m.body || '')
            .replace(/^[.!#/](video|mp4|vid)\s*/i, '')
            .trim();

        if (!input) {
            return reply(
                `╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n` +
                `│ 🎬 𝐕ɪᴅᴇo 𝐃oᴡɴʟoᴀᴅᴇʀ\n` +
                `│\n` +
                `│ 𝐔sᴀɢᴇ:\n` +
                `│ .video DIRECT_MP4_URL\n` +
                `╰━━━━━━━━━━━━━━━━━━╯${FOOTER}`
            );
        }

        if (!/^https?:\/\//i.test(input)) {
            return reply(
                `❌ Please provide an authorized direct video URL.${FOOTER}`
            );
        }

        const response = await axios.get(input, {
            responseType: 'arraybuffer',
            timeout: 120000,
            maxContentLength: 100 * 1024 * 1024,
            maxBodyLength: 100 * 1024 * 1024
        });

        const contentType = String(
            response.headers['content-type'] || ''
        ).toLowerCase();

        if (!contentType.startsWith('video/')) {
            return reply(
                `❌ URL did not return a video file.${FOOTER}`
            );
        }

        const videoBuffer = Buffer.from(response.data);

        if (!videoBuffer.length) {
            return reply(`❌ Empty video file.${FOOTER}`);
        }

        await conn.sendMessage(from, {
            video: videoBuffer,
            mimetype: contentType.split(';')[0] || 'video/mp4',
            fileName: 'AHMED-MD-VIDEO.mp4',
            caption:
                `╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n` +
                `│ 🎬 𝐕ɪᴅᴇo 𝐑ᴇᴀᴅʏ\n` +
                `│\n` +
                `│ ✅ 𝐒ᴜᴄᴄᴇssғᴜʟʟʏ 𝐒ᴇɴᴛ\n` +
                `╰━━━━━━━━━━━━━━━━━━╯${FOOTER}`
        }, {
            quoted: mek
        });

    } catch (error) {
        console.error('AHMED VIDEO ERROR:', error.message);

        return reply(
            `╭━━〔 ❌ 𝐃oᴡɴʟoᴀᴅ 𝐅ᴀɪʟᴇᴅ 〕━━╮\n` +
            `│ ${error.message || 'Unknown error'}\n` +
            `╰━━━━━━━━━━━━━━━━━━╯${FOOTER}`
        );
    }
});
