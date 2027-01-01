import { bot, yts, song, video, addAudioMetaData, generateList, lang, YT_URL_REGEX } from '../lib/lev/index.js'

bot(
  {
    pattern: 'yts ?(.*)',
    desc: lang.plugins.yts.desc,
    type: 'search',
  },
  async (message, match) => {
    if (!match) return await message.send(lang.plugins.yts.usage)
    const vid = YT_URL_REGEX.exec(match)
    if (vid) {
      const result = await yts(vid[1], true, null, message.id)
      const { title, description, duration, view, published } = result[0]
      return await message.send(
        `${lang.plugins.yts.title}${title}\n${lang.plugins.yts.time}${duration}\n${lang.plugins.yts.views}${view}\n${lang.plugins.yts.publish}${published}\n${lang.plugins.yts.desc_label}${description}`
      )
    }
    const result = await yts(match, false, null, message.id)
    const msg = result
      .map(
        ({ title, id, view, duration, published, author }) =>
          `• *${title.trim()}*\n${view ? `${lang.plugins.yts.views}${view}\n` : ''}${lang.plugins.yts.time}${duration}\n${lang.plugins.yts.author}${author}\n${published ? `${lang.plugins.yts.publish}${published}\n` : ''}${lang.plugins.yts.url}${id.startsWith('http') ? id : `https://www.youtube.com/watch?v=${id}`}\n\n`
      )
      .join('')

    return await message.send(msg.trim())
  }
)




