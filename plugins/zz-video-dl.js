
const { cmd } = require('../command');
const axios = require('axios');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';
const MAX_SIZE = 100 * 1024 * 1024;

cmd({
    pattern: 'video',
    alias: ['mp4','ytmp4','vid','playvid','playvideo',,'ytv'],
    desc: 'Send an authorized MP4 video',
    category: 'download',
    react: '🎬',
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const body =
            m?.text ||
            m?.body ||
            mek?.message?.conversation ||
            mek?.message?.extendedTextMessage?.text ||
            '';

        const url = body
            .replace(/^[.!/]?(video|mp4)\s*/i, '')
            .trim();

        if (!url) {
            return reply(
                '╭━━〔 𝐕ɪᴅᴇᴏ 𝐃ᴏᴡɴʟᴏᴀᴅᴇʀ 〕━━╮\n' +
                '┃ .video https://example.com/video.mp4\n' +
                '┃ .mp4 https://example.com/video.mp4\n' +
                '╰━━━━━━━━━━━━━━━━━━━━╯\n' +
                FOOTER
            );
        }

        if (!/^https?:\/\//i.test(url)) {
            return reply(
                '❌ Name-based search needs an authorized video search and delivery provider.\n' +
                FOOTER
            );
        }

        await reply('⏳ 𝐅ᴇᴛᴄʜɪɴɢ 𝐕ɪᴅᴇᴏ...');

        const response = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 120000,
            maxContentLength: MAX_SIZE,
            maxBodyLength: MAX_SIZE,
            validateStatus: status => status >= 200 && status < 300
        });

        const contentType = String(
            response.headers['content-type'] || ''
        ).toLowerCase();

        if (!contentType.startsWith('video/')) {
            throw new Error('Link did not return a video file.');
        }

        const buffer = Buffer.from(response.data);

        if (!buffer.length) {
            throw new Error('Video file is empty.');
        }

        const caption =
            '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n' +
            '┃ 🎬 𝐕ɪᴅᴇᴏ\n' +
            '┃ 📁 𝐅ɪʟᴇ: AHMED-MD.mp4\n' +
            '╰━━━━━━━━━━━━━━━━━━╯\n' +
            FOOTER;

        await conn.sendMessage(from, {
            video: buffer,
            mimetype: 'video/mp4',
            fileName: 'AHMED-MD.mp4',
            caption
        }, { quoted: mek });

    } catch (error) {
        console.error('[AHMED-MD VIDEO]', error);

        return reply(
            '❌ 𝐕ɪᴅᴇᴏ 𝐅ᴀɪʟᴇᴅ\n\n' +
            (error.message || 'Unknown error') +
            '\n\n' + FOOTER
        );
    }
});
