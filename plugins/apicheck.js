import fs from 'node:fs'
import axios from 'axios'
import { fileURLToPath } from 'node:url'
import { cmd } from '../command.js'

// tells which outside websites used by plugins are dead from THIS server
cmd({ pattern: 'apicheck', desc: 'Find plugins whose API is down', category: 'owner' },
  async (conn, mek, m, { reply, isOwner }) => {
    if (!isOwner) return reply('Owner only')
    const dir = fileURLToPath(new URL('.', import.meta.url))
    const hosts = new Map()
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'apicheck.js')) {
      for (const [, h] of fs.readFileSync(dir + f, 'utf8').matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)) {
        if (/catbox|whatsapp|github|google|youtube|youtu\.be|ibb\.co|telegra|wa\.me|imgur|postimg|pinimg|fbcdn|qu\.ax/i.test(h)) continue
        if (!hosts.has(h)) hosts.set(h, new Set())
        hosts.get(h).add(f.replace(/^zz-|\.js$/g, ''))
      }
    }
    reply(`Checking ${hosts.size} websites...`)
    const dead = []
    const list = [...hosts]
    for (let i = 0; i < list.length; i += 10) {
      await Promise.all(list.slice(i, i + 10).map(async ([h, files]) => {
        try { const r = await axios.get(`https://${h}`, { timeout: 12000, validateStatus: () => true, maxContentLength: 2e6 }); if (r.status >= 500 || r.status === 402) dead.push(`${h} (${r.status}): ${[...files].join(', ')}`) }
        catch (e) { if (!/maxContentLength/.test(e.message)) dead.push(`${h} (${e.code || 'down'}): ${[...files].join(', ')}`) }
      }))
    }
    reply(dead.length ? `Dead or failing:\n\n${dead.join('\n')}` : 'All websites are answering')
  })
