const { cmd } = require('../lib');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

cmd({
    pattern: "audix",
    alias: ["song3", "play3", "music3"],
    desc: "Song Download Without API",
    category: "downloader",
    react: "🎧",
    filename: __filename
},
async (conn, m, match, { from, prefix }) => {
    try {
        if (!match) {
            return await m.reply(`*┌───◉ AUDIX 🎧 ━━━┐*\n*│*\n*│  Use:* ${prefix}audix <song name>\n*│  Ex:* ${prefix}audix Pasoori\n*│*\n*└──────────────◉*\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
        }

        let query = match;
        await m.reply(`*🎧 Searching Your Song...*\n> ${query}\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

        let filePath = path.join(__dirname, `audix_${Date.now()}.mp3`);
        let command = `yt-dlp -x --audio-format mp3 --audio-quality 192K --no-playlist "ytsearch1:${query}" -o "${filePath}"`;

        exec(command, async (err) => {
            try {
                if (err || !fs.existsSync(filePath)) {
                    return await m.reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
                }

                await conn.sendMessage(from, {
                    audio: fs.readFileSync(filePath),
                    mimetype: 'audio/mpeg',
                    fileName: `${query}.mp3`
                }, { quoted: m });

                await m.reply(`*✅ Song Mil Gaya!*\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            } catch (e) {
                await m.reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
            }
        });

    } catch (e) {
        await m.reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
    }
});
