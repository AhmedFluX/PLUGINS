import { bot, photoEditor, lang } from '../lib/lev/index.js'

bot(
  {
    pattern: 'sketch',
    type: 'editor',
    desc: 'Sketch Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'sketch'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)

bot(
  {
    pattern: 'pencil',
    type: 'editor',
    desc: 'pencil Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'pencil'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)

bot(
  {
    pattern: 'color',
    type: 'editor',
    desc: 'color Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'color'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)

bot(
  {
    pattern: 'dark',
    type: 'editor',
    desc: 'Dramatic Look Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'dark'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)

bot(
  {
    pattern: 'cartoon',
    type: 'editor',
    desc: 'Dramatic Look Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'cartoon'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)

bot(
  {
    pattern: 'enhance',
    type: 'editor',
    desc: 'horned Look Photo editor.',
  },
  async (message) => {
    if (!message.reply_message || !message.reply_message.image)
      return await message.send(lang.plugins.common.reply_to_image)
    const { status, result } = await photoEditor(
      await message.reply_message.downloadAndSaveMediaMessage(),
      'enhance'
    )
    if (!status) return await message.send(result)
    return await message.sendFromUrl(result)
  }
)
