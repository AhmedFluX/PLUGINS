
const { cmd } = require('../command');
const axios = require('axios');

const API_BASE = 'https://ahmed-song-api.vercel.app';

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

const frame = (message) => `
╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ ${message}
┃
╰━━━━━━━━━━━━━━╯
${FOOTER}
`;

cmd({
    pattern: 'play',
    alias: ['song', 'music'],
    desc: 'Search and play songs',
    category: 'download',
    react: '🎵',
    filename: __filename
}, async (conn, mek, m, { from, reply, text }) => {
    try {
        if (!text) {
            return await reply(frame(
                '❌ ᴘʟᴇᴀsᴇ ᴘʀᴏᴠɪᴅᴇ ᴀ sᴏɴɢ ɴᴀᴍᴇ.\n\n' +
                'ᴜsᴀɢᴇ: .ᴘʟᴀʏ ᴀᴜᴅɪᴏ'
            ));
        }

        await reply(frame(
            '⏳ sᴇᴀʀᴄʜɪɴɢ ғᴏʀ ʏᴏᴜʀ sᴏɴɢ...\n' +
            'ᴘʟᴇᴀsᴇ ᴡᴀɪᴛ'
        ));

        const { data } = await axios.get(
            `${API_BASE}/api/search`,
            {
                params: { q: text.trim() },
                timeout: 20000
            }
        );

        if (!data.status || !data.results?.length) {
            return await reply(frame(
                '❌ ɴᴏ sᴏɴɢ ғᴏᴜɴᴅ.\n' +
                'ᴛʀʏ ᴀɴᴏᴛʜᴇʀ sᴏɴɢ ɴᴀᴍᴇ.'
            ));
        }

        const song = data.results[0];

        if (!song.audioUrl) {
            return await reply(frame(
                '⚠️ sᴏɴɢ ғᴏᴜɴᴅ ᴏɴ ʏᴏᴜᴛᴜʙᴇ, ʙᴜᴛ ᴀᴜᴅɪᴏ ɪs ɴᴏᴛ ᴀᴠᴀɪʟᴀʙʟᴇ ɪɴ ᴏᴜʀ ᴀᴜᴅɪᴏ ʟɪʙʀᴀʀʏ.'
            ));
        }

        const audioURL = new URL(song.audioUrl);

        if (
            audioURL.hostname !== 'ahmed-song-api.vercel.app' ||
            !audioURL.pathname.startsWith('/audio/')
        ) {
            return await reply(frame(
                '❌ ɪɴᴠᴀʟɪᴅ ᴀᴜᴅɪᴏ ᴜʀʟ.'
            ));
        }

        await conn.sendMessage(from, {
            audio: { url: song.audioUrl },
            mimetype: 'audio/mpeg',
            fileName: `${song.title || 'AHMED-MD'}.mp3`,
            ptt: false
        }, { quoted: mek });

    } catch (error) {
        console.error('PLAY ERROR:', error);

        await reply(frame(
            '💢 sᴏᴍᴇᴛʜɪɴɢ ᴡᴇɴᴛ ᴡʀᴏɴɢ.\n' +
            'ᴀᴜᴅɪᴏ ᴄᴏᴜʟᴅ ɴᴏᴛ ʙᴇ sᴇɴᴛ.\n\n' +
            `ᴇʀʀᴏʀ: ${error.message}`
        ));
    }
});
