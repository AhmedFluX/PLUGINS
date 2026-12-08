
const { cmd } = require('../command');
const axios = require('axios');
const yts = require('yt-search');

const API_ENDPOINT = 'https://knightbotapi.stream/api/download/ytmp4';
const API_KEY = 'knight';
const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

cmd({
    pattern: 'video',
    alias: ['mp4','vid','ytmp4'],
    desc: 'Search and send video',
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

        const query = body
            .replace(/^[.!/]?(video|mp4)\s*/i, '')
            .trim();

        if (!query) {
            return reply(
                '╭━━〔 𝐕ɪᴅᴇᴏ 𝐃ᴏᴡɴʟᴏᴀᴅᴇʀ 〕━━╮\n' +
                '┃ .video cartoon\n' +
                '┃ .mp4 cartoon\n' +
                '╰━━━━━━━━━━━━━━━━━━╯\n' + FOOTER
            );
        }

        await reply('🔎 𝐒ᴇᴀʀᴄʜɪɴɢ 𝐕ɪᴅᴇᴏ...');

        const search = await yts(query);
        const video = search.videos?.[0];

        if (!video) {
            return reply('❌ 𝐍ᴏ 𝐕ɪᴅᴇᴏ 𝐅ᴏᴜɴᴅ.\n' + FOOTER);
        }

        // Request the configured video provider.
        const apiResponse = await axios.get(API_ENDPOINT, {
            params: {
                apikey: API_KEY,
                format: '480p',
                url: video.url
            },
            timeout: 120000,
            responseType: 'arraybuffer',
            maxContentLength: 64 * 1024 * 1024
        });

        const contentType =
            apiResponse.headers['content-type'] || '';

        if (!contentType.includes('video/')) {
            throw new Error(
                'Video provider did not return a video file. API access or response format may be incompatible.'
            );
        }

        const buffer = Buffer.from(apiResponse.data);

        if (!buffer.length) {
            throw new Error('Empty video response.');
        }

        const caption =
            '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n' +
            `┃ 🎬 𝐓ɪᴛʟᴇ: ${video.title}\n` +
            `┃ ⏱️ 𝐃ᴜʀᴀᴛɪᴏɴ: ${video.timestamp || 'Unknown'}\n` +
            `┃ 👁️ 𝐕ɪᴇᴡs: ${video.views || 'Unknown'}\n` +
            `┃ 📺 𝐂ʜᴀɴɴᴇʟ: ${video.author?.name || 'Unknown'}\n` +
            '╰━━━━━━━━━━━━━━━━━━╯\n' +
            FOOTER;

        await conn.sendMessage(from, {
            video: buffer,
            mimetype: 'video/mp4',
            fileName: 'AHMED-MD.mp4',
            caption
        }, { quoted: mek });

    } catch (error) {
        console.error('VIDEO PLUGIN ERROR:', error);

        return reply(
            '❌ 𝐕ɪᴅᴇᴏ 𝐅ᴀɪʟᴇᴅ\n\n' +
            (error.message || 'Unknown error') +
            '\n\n' + FOOTER
        );
    }
});
