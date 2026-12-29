import { bot, isUrl } from '../lib/lev/index.js'
import { download } from '../lib/ytdlp.js'

async function grab(message, match, audio) {
  const url = isUrl(match || message.reply_message?.text)
  if (!url) return await message.send(`Example: ${audio ? 'ytmp3' : 'ytdl'} <link>${audio ? '' : '\nQuality: ytdl 480 <link>'}`)
  await message.send('⬇️ Downloading...')
  const quality = Number(String(match).match(/^(144|240|360|480|720|1080)p?\s/)?.[1]) || 720
  const { buffer, title } = await download(url, { audio, quality })
  if (audio) return await message.send(buffer, { quoted: message.data, mimetype: 'audio/mpeg' }, 'audio')
  return await message.sendFromUrl(buffer, { quoted: message.data, caption: title })
}

bot({ pattern: 'ytdl ?(.*)', desc: 'Download video from any yt-dlp supported site', type: 'download' }, (message, match) => grab(message, match, false))
bot({ pattern: 'ytmp3 ?(.*)', desc: 'Download audio from any yt-dlp supported site', type: 'download' }, (message, match) => grab(message, match, true))
