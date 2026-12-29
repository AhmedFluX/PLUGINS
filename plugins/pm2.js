import { bot, lang, sleep } from '../lib/lev/index.js'
import { restartInstance } from '../lib/lev/index.js'

bot(
  {
    pattern: 'reboot ?(.*)',
    desc: lang.plugins.reboot.desc,
    type: 'misc',
  },
  async (message) => {
    await message.send(lang.plugins.reboot.starting)
    await sleep(3000)
    restartInstance()
  }
)
