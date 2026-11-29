const axios = require("axios");
const { sleep } = require('../lib/functions');
const { cmd, commands } = require("../command");
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

cmd({
    pattern: "audix",
    alias: ["song3", "play3", "music3"],
    desc: "Song Download Without API.",
    react: "🎧",
    category: "downloader",
    filename: __filename,
},
async (conn, mek, m, { from, text, reply, prefix }) => {
    try {
        if (!text) {
            return reply(`*┌───◉ AUDIX 🎧 ━━━┐*\n*│*\n*│  Use:* ${prefix}audix <song name>\n*│  Ex:* ${prefix}audix Pasoori\n*│*\n*└──────────────◉*\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
        }

        await reply(`*🎧 Searching Your Song...*\n> ${text}\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

        let filePath = path.join(__dirname, `audix_${Date.now()}.mp3`);
        let command = `yt-dlp -x --audio-format mp3 --audio-quality 192K --no-playlist "ytsearch1:${text}" -o "${filePath}"`;

        exec(command, async (err) => {
            try {
                if (err || !fs.existsSync(filePath)) {
                    return reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
                }

                await conn.sendMessage(from, {
                    audio: fs.readFileSync(filePath),
                    mimetype: 'audio/mpeg',
                    fileName: `${text}.mp3`
                }, { quoted: mek });

                await reply(`*✅ Song Mil Gaya!*\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            } catch (e) {
                reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
            }
        });

    } catch (e) {
        console.error("Error in audix command:", e);
        reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
    }
});
