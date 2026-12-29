import { bot, lang } from '../lib/lev/index.js'
import { Jimp } from 'jimp'
import QRCode from 'qrcode'
import QRReader from 'qrcode-reader'

bot({ pattern: 'qr ?(.*)', desc: lang.plugins.qr.desc, type: 'misc' }, async (message, match) => {
  if (match) return await message.send(await QRCode.toBuffer(match, { width: 600 }), {}, 'image')
  if (!message.reply_message || !message.reply_message.image)
    return await message.send(lang.plugins.qr.usage)

  const { bitmap } = await Jimp.read(await message.reply_message.downloadMediaMessage())
  const qr = new QRReader()
  qr.callback = (err, value) => message.send(err ?? value.result, { quoted: message.data })
  qr.decode(bitmap)
})
