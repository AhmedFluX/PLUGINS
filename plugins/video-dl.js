
const { cmd } = require('../command');
const axios = require('axios');
const yts = require('yt-search');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

function getText(m, mek) {
    return (
        m?.text ||
        m?.body ||
        mek?.message?.conversation ||
        mek?.message?.extendedTextMessage?.text ||
        ''
    ).trim();
}

async function sendText(conn, from, text, mek) {
    return conn.sendMessage(
        from,
        { text },
        { quoted: mek }
    );
}

cmd({
    pattern: 'video',
    alias: ['mp4', vid'],
    desc: 'Search videos or send direct MP4 links',
    category: 'download',
    react: '🎬',
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const raw = getText(m, mek);
        const query = raw.replace(/^[.!/]?(video|mp4)\s*/i, '').trim();

        if (!query) {
            return reply(
                '╭━━〔 𝐕ɪᴅᴇᴏ 𝐃ᴏᴡɴʟᴏᴀᴅᴇʀ 〕━━╮\n' +
                '┃\n' +
                '┃ • .video cartoon\n' +
                '┃ • .video https://example.com/video.mp4\n' +
                '┃\n' +
                '╰━━━━━━━━━━━━━━━━━━╯\n' +
                FOOTER
            );
        }

        // Direct MP4 link
        if (/^https?:\/\/\S+\.mp4(?:\?\S*)?$/i.test(query)) {
            await reply('⏳ 𝐃ᴏᴡɴʟᴏᴀᴅɪɴɢ 𝐕ɪᴅᴇᴏ...');

            const response = await axios.get(query, {
                responseType: 'arraybuffer',
                timeout: 120000,
                maxContentLength: 64 * 1024 * 1024,
                maxBodyLength: 64 * 1024 * 1024
            });

            const videoBuffer = Buffer.from(response.data);
            const contentType = response.headers['content-type'] || '';

            if (!contentType.includes('video') && !query.toLowerCase().includes('.mp4')) {
                throw new Error('The link did not return a video file.');
            }

            if (!videoBuffer.length) {
                throw new Error('Empty video file received.');
            }

            await conn.sendMessage(from, {
                video: videoBuffer,
                mimetype: 'video/mp4',
                fileName: 'AHMED-MD.mp4',
                caption:
                    '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n' +
                    '┃ 🎬 𝐕ɪᴅᴇᴏ 𝐒ᴇɴᴅᴇᴅ\n' +
                    '╰━━━━━━━━━━━━━━━━╯\n' +
                    FOOTER
            }, { quoted: mek });

            return;
        }

        // Search video by name or YouTube URL
        await reply('🔎 𝐒ᴇᴀʀᴄʜɪɴɢ 𝐕ɪᴅᴇᴏ...');

        const result = await yts(query);
        const video = result.videos?.[0];

        if (!video) {
            return reply('❌ 𝐍ᴏ 𝐕ɪᴅᴇᴏ 𝐅ᴏᴜɴᴅ.');
        }

        const caption =
            '╭━━〔 𝐕ɪᴅᴇᴏ 𝐑ᴇsᴜʟᴛ 〕━━╮\n' +
            '┃\n' +
            `┃ 🎬 𝐓ɪᴛʟᴇ: ${video.title}\n` +
            `┃ ⏱️ 𝐃ᴜʀᴀᴛɪᴏɴ: ${video.timestamp}\n` +
            `┃ 👁️ 𝐕ɪᴇᴡs: ${video.views}\n` +
            `┃ 📺 𝐂ʜᴀɴɴᴇʟ: ${video.author?.name || 'Unknown'}\n` +
            '┃\n' +
            `┃ 🔗 𝐋ɪɴᴋ: ${video.url}\n` +
            '┃\n' +
            '╰━━━━━━━━━━━━━━━━━━╯\n' +
            FOOTER;

        if (video.thumbnail) {
            await conn.sendMessage(from, {
                image: { url: video.thumbnail },
                caption
            }, { quoted: mek });
        } else {
            await sendText(conn, from, caption, mek);
        }

        await sendText(
            conn,
            from,
            'ℹ️ Search result mil gaya. Actual video bhejne ke liye authorized direct MP4 link chahiye.',
            mek
        );

    } catch (error) {
        console.error('AHMED-MD VIDEO ERROR:', error);

        return reply(
            '❌ 𝐕ɪᴅᴇᴏ 𝐄ʀʀᴏʀ\n\n' +
            (error.message || 'Unable to process video.') +
            '\n\n' + FOOTER
        );
    }
});
