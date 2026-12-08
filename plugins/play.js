
const { cmd } = require('../command');
const axios = require('axios');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

function frame(text) {
    return `
╭━━〔 💎 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
${text}
╰━━━━━━━━━━━━━━━━━━╯
${FOOTER}`;
}

async function playHandler(conn, mek, m, context) {
    try {
        const input = String(context.q || '').trim();
        const chat = m.chat || mek.key.remoteJid;

        if (!input) {
            return await conn.sendMessage(chat, {
                text: frame(
                    '│ 🎵 𝐀ᴜᴅɪo 𝐏ʟᴀʏᴇʀ\n' +
                    '│\n' +
                    '│ 𝐔sᴀɢᴇ:\n' +
                    '│ .play AUDIO_URL\n' +
                    '│ .gan AUDIO_URL\n' +
                    '╰━━━━━━━━━━━━━━━━━━╯'
                )
            }, { quoted: mek });
        }

        if (!/^https:\/\/\S+$/i.test(input)) {
            return await conn.sendMessage(chat, {
                text: frame(
                    '│ ❌ 𝐈ɴᴠᴀʟɪᴅ 𝐀ᴜᴅɪo 𝐔ʀʟ\n' +
                    '│\n' +
                    '│ 𝐏ʟᴇᴀsᴇ 𝐏ʀoᴠɪᴅᴇ 𝐀ɴ\n' +
                    '│ 𝐀ᴜᴛʜoʀɪᴢᴇᴅ 𝐀ᴜᴅɪo 𝐋ɪɴᴋ'
                )
            }, { quoted: mek });
        }

        await conn.sendMessage(chat, {
            text: frame(
                '│ ⏳ 𝐏ʀoᴄᴇssɪɴɢ 𝐀ᴜᴅɪo...\n' +
                '│ 🎧 𝐏ʟᴇᴀsᴇ 𝐖ᴀɪᴛ'
            )
        }, { quoted: mek });

        // Check that the URL is reachable
        const response = await axios.get(input, {
            responseType: 'stream',
            timeout: 30000,
            maxContentLength: 50 * 1024 * 1024
        });

        const contentType = String(
            response.headers['content-type'] || ''
        );

        if (!contentType.startsWith('audio/')) {
            response.data.destroy();

            return await conn.sendMessage(chat, {
                text: frame(
                    '│ ❌ 𝐋ɪɴᴋ 𝐈s 𝐍oᴛ 𝐀ᴜᴅɪo\n' +
                    '│ 𝐏ʀoᴠɪᴅᴇ 𝐀 𝐃ɪʀᴇᴄᴛ 𝐀ᴜᴅɪo 𝐋ɪɴᴋ'
                )
            }, { quoted: mek });
        }

        response.data.destroy();

        await conn.sendMessage(chat, {
            audio: { url: input },
            mimetype: contentType,
            fileName: 'AHMED-MD-Audio',
            ptt: false
        }, { quoted: mek });

    } catch (error) {
        console.log('AHMED PLAY ERROR:', error.message);

        await conn.sendMessage(
            m.chat || mek.key.remoteJid,
            {
                text: frame(
                    '│ ❌ 𝐀ᴜᴅɪo 𝐒ᴇɴᴅ 𝐅ᴀɪʟᴇᴅ\n' +
                    '│\n' +
                    '│ 𝐏ʟᴇᴀsᴇ 𝐂ʜᴇᴄᴋ 𝐓ʜᴇ 𝐋ɪɴᴋ
                )
            },
            { quoted: mek }
        );
    }
}

cmd({
    pattern: 'play',
    alias: ['alexa', 'song', 'music'],
    desc: 'Send authorized audio',
    category: 'download',
    react: '🎵',
    filename: __filename
}, playHandler);
