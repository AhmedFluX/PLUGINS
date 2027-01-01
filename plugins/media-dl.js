import yts from 'yt-search'
import { cmd } from '../command.js'
import { download } from '../lib/ytdlp.js'
import { downloadMedia, saveTemp, unwrap } from '../lib/lev/message.js'
import { getFfmpegBuffer, webpToMp4 } from '../lib/lev/media.js'

const replied = (mek) => unwrap(mek.message)?.extendedTextMessage?.contextInfo?.quotedMessage
const pick = async (q) => {
  const link = q.match(/https?:\/\/\S+/)?.[0]
  if (link) return { url: link }
  const v = (await yts(q)).videos[0]
  if (!v) throw new Error('Kuch nahi mila')
  return { url: v.url, title: v.title, thumbnail: v.thumbnail, time: v.timestamp }
}
const card = (conn, from, mek, v) => v.title && conn.sendMessage(from, { image: { url: v.thumbnail }, caption: `*${v.title}*\nDuration: ${v.time}\n\nDownloading...` }, { quoted: mek })

cmd({ pattern: 'audix', alias: ['play', 'alexa', 'song', 'mp3', 'music', 'ytmp3', 'yta', 'song3', 'play3', 'music3'], desc: 'Song by name or link (reply to a video to get its audio)', react: '🎧', category: 'download' },
  async (conn, mek, m, { from, q, reply }) => {
    try {
      const old = replied(mek)
      if (!q && (old?.videoMessage || old?.audioMessage)) {
        const file = await saveTemp(await downloadMedia(old), 'in')
        return await conn.sendMessage(from, { audio: await getFfmpegBuffer(file, 'a.mp3', 'mp3'), mimetype: 'audio/mpeg' }, { quoted: mek })
      }
      if (!q) return reply('Example: audix Pasoori')
      const v = await pick(q)
      await card(conn, from, mek, v)
      const { buffer, title } = await download(v.url, { audio: true, title: v.title })
      await conn.sendMessage(from, { audio: buffer, mimetype: 'audio/mpeg', fileName: `${v.title || title}.mp3` }, { quoted: mek })
    } catch (e) { reply(`❌ Audio download nahi hua: ${e.message}`) }
  })

cmd({ pattern: 'video', alias: ['vid', 'mp4', 'ytv', 'ytmp4', 'ytvideo'], desc: 'Video by name or link, e.g. video 480 <name>', react: '🎬', category: 'download' },
  async (conn, mek, m, { from, q, reply }) => {
    try {
      if (!q && replied(mek)?.stickerMessage) {
        const file = await saveTemp(await downloadMedia(replied(mek)), 'st')
        return await conn.sendMessage(from, { video: await webpToMp4(file) }, { quoted: mek })
      }
      const quality = Number(q.match(/^(144|240|360|480|720|1080)p?\s+/)?.[1]) || 720
      const query = q.replace(/^(144|240|360|480|720|1080)p?\s+/, '')
      if (!query) return reply('Example: video 480 Pasoori')
      const v = await pick(query)
      await card(conn, from, mek, v)
      const { buffer, title } = await download(v.url, { quality })
      await conn.sendMessage(from, { video: buffer, mimetype: 'video/mp4', caption: `*${v.title || title}*` }, { quoted: mek })
    } catch (e) { reply(`❌ Video download nahi hui: ${e.message}`) }
  })
