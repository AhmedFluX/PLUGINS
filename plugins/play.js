
const { cmd } = require('../command');
const axios = require('axios');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

function design(text) {
    return `
╭━━〔 💎 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
${text}
╰━━━━━━━━━━━━━━━━━━╯
${FOOTER}`;
}

async function playHandler(conn, mek, m, context) {
    const from = context.from || mek.key.remoteJid;
    const q = String(context.q || '').trim();

    try {
        if (!q) {
            return await conn.sendMessage(from, {
                text: design(
                    '│ 🎵 𝐀ᴜᴅɪo 𝐏ʟᴀʏᴇʀ\n' +
                    '│\n' +
                    '│ 𝐔sᴀɢᴇ:\n' +
                    '│ .play DIRECT_AUDIO_URL\n' +
                    '│ .gan DIRECT_AUDIO_URL'
                )
            }, { quoted: mek });
        }

        if (!/^https?:\/\/\S+$/i.test(q)) {
            return await conn.sendMessage(from, {
                text: design(
                    '│ ❌ 𝐈ɴᴠᴀʟɪᴅ 𝐋ɪɴᴋ\n' +
                    '│ 𝐏ʀoᴠɪᴅᴇ 𝐀 𝐃ɪʀᴇᴄᴛ 𝐀ᴜᴅɪo 𝐔ʀʟ'
                )
            }, { quoted: mek });
        }

        await conn.sendMessage(from, {
            text: design('│ ⏳ 𝐏ʀoᴄᴇssɪɴɢ 𝐀ᴜᴅɪo...')
        }, { quoted: mek });

        const check = await axios.head(q, {
            timeout: 20000,
            maxRedirects: 5
        });

        const contentType = String(
            check.headers['content-type'] || ''
        ).toLowerCase();

        if (!contentType.startsWith('audio/')) {
            return await conn.sendMessage(from, {
                text: design(
                    '│ ❌ 𝐍oᴛ 𝐀ɴ 𝐀ᴜᴅɪo 𝐅ɪʟᴇ\n' +
                    '│ 𝐏ʟᴇᴀsᴇ 𝐂ʜᴇᴄᴋ 𝐘oᴜʀ 𝐋ɪɴᴋ'
                )
            }, { quoted: mek });
        }

        await conn.sendMessage(from, {
            audio: { url: q },
            mimetype: contentType,
            fileName: 'AHMED-MD-Audio',
            ptt: false
        }, { quoted: mek });

    } catch (error) {
        console.log('AHMED PLAY ERROR:', error.message);

        await conn.sendMessage(from, {
            text: design(
                '│ ❌ 𝐀ᴜᴅɪo 𝐒ᴇɴᴅ 𝐅ᴀɪʟᴇᴅ\n' +
                '│ 𝐂ʜᴇᴄᴋ 𝐘oᴜʀ 𝐀ᴜᴅɪo 𝐋ɪɴᴋ'
            )
        }, { quoted: mek });
    }
}

cmd({
    pattern: 'play',
    alias: ['gana', 'song', 'music'],
    desc: 'Send authorized audio',
    category: 'download',
    react: '🎵',
    filename: __filename
}, playHandler);
