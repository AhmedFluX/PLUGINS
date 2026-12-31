import yts from 'yt-search'
import { cmd } from '../command.js'
import { download } from '../lib/ytdlp.js'

cmd({ pattern: 'audix', alias: ['song3', 'play3', 'music3', 'play'], desc: 'Send a song by name or link', react: '🎧', category: 'download' },
  async (conn, mek, m, { from, q, reply }) => {
    if (!q) return reply('Example: audix Pasoori')
    const link = q.match(/https?:\/\/\S+/)?.[0]
    const found = link ? null : (await yts(q)).videos[0]
    if (!link && !found) return reply('❌ Song nahi mila')
    if (found) await conn.sendMessage(from, { image: { url: found.thumbnail }, caption: `🎧 *${found.title}*\n⏱️ ${found.timestamp}\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ` }, { quoted: mek })
    const { buffer, title } = await download(link || found.url, { audio: true, title: found?.title })
    await conn.sendMessage(from, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: mek })
  })
