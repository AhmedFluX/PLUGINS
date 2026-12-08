
const { cmd } = require('../command');
const axios = require('axios');

const FOOTER = '\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

function design(text) {
    return `╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
${text}
╰━━━━━━━━━━━━━━━━━━╯${FOOTER}`;
}

cmd({
    pattern: 'play',
    alias: ['gan', 'song', 'music', 'ytmp3'],
    react: '🎵',
    desc: 'Search and play a song',
    category: 'music',
    use: '.play Believer',
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const body = m.body || '';
        const query = body
            .replace(/^[.!#/]?(play|gan|song|music|ytmp3)\s*/i, '')
            .trim();

        if (!query) {
            return reply(design(
                '│ 🎵 𝐌ᴜsɪᴄ 𝐏ʟᴀʏᴇʀ\n│\n' +
                '│ 𝐔sᴀɢᴇ:\n' +
                '│ .play Believer\n' +
                '│ .gan Sajde'
            ));
        }

        await reply(design(
            `│ 🔎 𝐒ᴇᴀʀᴄʜɪɴɢ...\n│ ${query}`
        ));

        const api =
            `https://apis.davidcyriltech.my.id/play?query=${encodeURIComponent(query)}`;

        const response = await axios.get(api, {
            timeout: 30000
        });

        const data = response.data;

        if (
            !data ||
            !data.status ||
            !data.result ||
            !data.result.download_url
        ) {
            return reply(design(
                `│ ❌ 𝐍o 𝐒oɴɢ 𝐅oᴜɴᴅ\n│ ${query}`
            ));
        }

        const song = data.result;

        await conn.sendMessage(from, {
            audio: {
                url: song.download_url
            },
            mimetype: 'audio/mp4',
            ptt: false
        }, {
            quoted: mek
        });

        
const caption =
    `╭━━〔 💎 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n` +
    `│ 🎵 𝐓ɪᴛʟᴇ: ${song.title || query}\n` +
    `│ 👁️ 𝐕ɪᴇᴡs: ${song.views || '-'}\n` +
    `│ ⏱️ 𝐃ᴜʀᴀᴛɪoɴ: ${song.duration || '-'}\n` +
    `│ 🔗 𝐔ʀʟ: ${song.video_url || '-'}\n` +
    `╰━━━━━━━━━━━━━━━━━━╯\n\n` +
    `© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`;

const thumbnail =
    song.thumbnail ||
    song.thumbnail_url ||
    song.image;

if (thumbnail) {
    await conn.sendMessage(from, {
        image: { url: thumbnail },
        caption: caption
    }, { quoted: mek });
} else {
    await reply(caption);
}

// Audio comes AFTER song details
await conn.sendMessage(from, {
    audio: { url: song.download_url },
    mimetype: 'audio/mp4',
    ptt: false
}, { quoted: mek });


    } catch (error) {
        console.log('AHMED PLAY ERROR:', error.message);

        await reply(design(
            '│ ❌ 𝐏ʟᴀʏ 𝐅ᴀɪʟᴇᴅ\n' +
            '│ 𝐀ᴘɪ 𝐌ɪɢʜᴛ 𝐁ᴇ 𝐔ɴᴀᴠᴀɪʟᴀʙʟᴇ\n' +
            '│ 𝐓ʀʏ 𝐀ɢᴀɪɴ 𝐋ᴀᴛᴇʀ'
        ));
    }
});
