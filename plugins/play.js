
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
    desc: 'Search songs by name',
    category: 'download',
    react: '🎵',
    filename: __filename
}, async (conn, mek, m, { from, reply, text }) => {
    try {
        if (!text) {
            return await reply(frame(
                '❌ ᴘʟᴇᴀsᴇ ᴘʀᴏᴠɪᴅᴇ ᴀ sᴏɴɢ ɴᴀᴍᴇ.\n\n' +
                'ᴜsᴀɢᴇ: .ᴘʟᴀʏ ᴘᴀsᴏᴏʀɪ'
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

        const message = `
╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ 🎵 ᴛɪᴛʟᴇ: ${song.title}
┃
┃ 🎤 ᴄʜᴀɴɴᴇʟ: ${song.channel}
┃
┃ ⏱️ ᴅᴜʀᴀᴛɪᴏɴ: ${song.duration}
┃
┃ 👁️ ᴠɪᴇᴡs: ${song.views}
┃
┃ 🔗 ʟɪɴᴋ:
┃ ${song.url}
┃
╰━━━━━━━━━━━━━━╯
${FOOTER}`;

        await conn.sendMessage(from, {
            image: { url: song.thumbnail },
            caption: message
        }, { quoted: mek });

    } catch (error) {
        console.error('PLAY ERROR:', error);

        await reply(frame(
            '💢 sᴏᴍᴇᴛʜɪɴɢ ᴡᴇɴᴛ ᴡʀᴏɴɢ.\n' +
            'ᴀᴘɪ ᴍᴀʏ ʙᴇ ᴜɴᴀᴠᴀɪʟᴀʙʟᴇ.\n\n' +
            `ᴇʀʀᴏʀ: ${error.message}`
        ));
    }
});
