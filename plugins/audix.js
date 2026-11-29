const axios = require("axios");
const { sleep } = require('../lib/functions');
const { cmd, commands } = require("../command");
const fs = require('fs');
const path = require('path');

cmd({
    pattern: "audix",
    alias: ["song3", "play3", "music3"],
    desc: "Song Download Without API Key.",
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

        // 1. YouTube Search - Sirf axios se, koi install nahi
        let searchRes = await axios.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(text)}`, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        let videoId = searchRes.data.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/)?.[1];
        if (!videoId) return reply(`❌ Song Nahi Mila!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

        let ytUrl = `https://www.youtube.com/watch?v=${videoId}`;

        // 2. Download Link - Free API, No Key Needed
        let dlRes = await axios.get(`https://api.siputzx.my.id/api/d/youtube/mp3?url=${encodeURIComponent(ytUrl)}`);
        let dlUrl = dlRes.data?.data?.dl || dlRes.data?.dl || dlRes.data?.data?.download;

        if (!dlUrl) return reply(`❌ Download Link Nahi Mila, Dobara Try Karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

        // 3. Audio Download
        let filePath = path.join(__dirname, `audix_${Date.now()}.mp3`);
        let audioRes = await axios.get(dlUrl, { responseType: 'arraybuffer' });
        fs.writeFileSync(filePath, Buffer.from(audioRes.data));

        await conn.sendMessage(from, {
            audio: fs.readFileSync(filePath),
            mimetype: 'audio/mpeg',
            fileName: `${text}.mp3`
        }, { quoted: mek });

        await reply(`*✅ Song Mil Gaya!*\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);

        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    } catch (e) {
        console.error("Error in audix command:", e);
        reply(`❌ An error occurred while processing your request. Dobara try karo!\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`);
    }
});
