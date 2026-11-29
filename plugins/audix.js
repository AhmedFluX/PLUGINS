const { cmd } = require('../lib');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

cmd({
    pattern: "audix",
    alias: ["song2", "play2", "music2"],
    desc: "Bina API ke Song Download",
    category: "downloader",
    react: "🎧",
    filename: __filename
},
async (conn, m, match, { from, prefix }) => {
    try {
        if (!match) return await m.reply(
`*┌───◉ AHMED-MD ━━━┐*
*│*
*│  Use:* ${prefix}audix <song name>
*│  Ex:* ${prefix}audix Pasoori
*│*
*└──────────────◉*`
        );

        let query = match;
        await m.reply(`*_🎧 Searching Your Song..._*\n\n> *${query}*`);

        let fileName = `audix_${Date.now()}.mp3`;
        let filePath = path.join(__dirname, fileName);

        // Bina API - yt-dlp direct
        let command = `yt-dlp -x --audio-format mp3 --audio-quality 0 "ytsearch1:${query}" -o "${filePath}" --no-playlist`;

        exec(command, async (err) => {
            if (err || !fs.existsSync(filePath)) {
                return await m.reply(`*❌ Download Fail Hogaya! Dobara Try Karo.*\n\n> *AHMED-MD*`);
            }

            await conn.sendMessage(from, {
                audio: fs.readFileSync(filePath),
                mimetype: 'audio/mpeg',
                fileName: `${query}.mp3`,
                caption: `*┌───◉ AHMED-MD 🎧 ━━━┐*\n*│*\n*│  🎵 Song:* ${query}\n*│  ✅ Status:* Downloaded\n*│*\n*└──────────────◉*\n\n> *AHMED-MD*`
            }, { quoted: m });

            // Storage clean
            fs.unlinkSync(filePath);
        });

    } catch (e) {
        await m.reply(`*Error:* ${e.message}\n\n> *AHMED-MD • MULTI-DEVICE BOT*`);
    }
}); 
