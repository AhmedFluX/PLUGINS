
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
    alias: ['gana', 'song', 'music', 'alexa', 'ytmp3'],
    react: '🎵',
    desc: 'Search and play a song',
    category: 'music',
    use: '.play Believer',
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const body = m.body || '';
        const query = body
            .replace(/^[.!#/]?(play|gana|gan|song|music|alexa|ytmp3)\s*/i, '')
            .trim();

        if (!query) {
            return reply(design(
                '│ 🎵 𝐌ᴜsɪᴄ 𝐏ʟᴀʏᴇʀ\n│\n' +
                '│ 𝐔sᴀɢᴇ:\n' +
                '│ .play Believer\n' +
                '│ .song Sajde'
            ));
        }

        // STEP 1: SEARCH SONG (ORIGINAL API)
        const searchApi =
            `https://apis.davidcyriltech.my.id/play?query=${encodeURIComponent(query)}`;

        const searchResponse = await axios.get(searchApi, {
            timeout: 30000
        });

        const searchData = searchResponse.data;

        if (
            !searchData ||
            !searchData.status ||
            !searchData.result
        ) {
            return reply(design(
                `│ ❌ 𝐍o 𝐒oɴɢ 𝐅oᴜɴᴅ\n│ ${query}`
            ));
        }

        const searchResult = searchData.result;

        // Get YouTube URL from search result
        const videoUrl =
            searchResult.video_url ||
            searchResult.url;

        if (!videoUrl) {
            return reply(design(
                '│ ❌ 𝐘oᴜTᴜʙᴇ 𝐔ʀʟ 𝐍oᴛ 𝐅oᴜɴᴅ'
            ));
        }

        // STEP 2: DOWNLOAD AUDIO (KNIGHTBOT API)
        const downloadResponse = await axios.get(
            'https://knightbotapi.stream/api/download/ytaudio',
            {
                params: {
                    apikey: 'knight',
                    format: '128kbps',
                    url: videoUrl
                },
                timeout: 60000
            }
        );

        const { success, result } = downloadResponse.data;

        if (!success || !result || !result.download) {
            return reply(design(
                '│ ❌ 𝐀ᴜᴅɪo 𝐃oᴡɴʟoᴀᴅ 𝐅ᴀɪʟᴇᴅ'
            ));
        }

        const song = result;

        // STEP 3: SONG DETAILS
        const caption =
            `╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮\n` +
            `│ 🎵 𝐓ɪᴛʟᴇ: ${song.title || searchResult.title || query}\n` +
            `│ 👁️ 𝐕ɪᴇᴡs: ${searchResult.views || '-'}\n` +
            `│ ⏱️ 𝐃ᴜʀᴀᴛɪoɴ: ${song.duration || searchResult.duration || '-'}\n` +
            `│ 🔗 𝐔ʀʟ: ${song.url || videoUrl}\n` +
            `╰━━━━━━━━━━━━━━━━━━╯${FOOTER}`;

        const thumbnail =
            song.thumbnail ||
            searchResult.thumbnail ||
            searchResult.thumbnail_url ||
            searchResult.image;

        if (thumbnail) {
            await conn.sendMessage(from, {
                image: { url: thumbnail },
                caption: caption
            }, { quoted: mek });
        } else {
            await reply(caption);
        }

        // STEP 4: SEND AUDIO AFTER DETAILS
        await conn.sendMessage(from, {
            audio: { url: song.download },
            mimetype: 'audio/mpeg',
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
