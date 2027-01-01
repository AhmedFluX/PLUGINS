import { cmd, commands } from '../command.js'
import { secondsToHms } from '../lib/lev/utils.js'
import { getPrefix } from '../lib/prefix.js'

cmd({ pattern: 'menu', alias: ['help', 'list'], desc: 'All commands', category: 'misc' },
  async (conn, mek, m, { from, q }) => {
    const p = getPrefix(conn.userConfig)
    const all = commands.filter((c) => c.pattern && !c.dontAddCommandList)
    if (q) {
      const c = all.find((x) => x.pattern === q.toLowerCase() || x.alias?.includes(q.toLowerCase()))
      return conn.sendMessage(from, { text: c ? `*${p}${c.pattern}*\n${c.desc || 'No description'}${c.alias?.length ? `\nAlso: ${c.alias.join(', ')}` : ''}` : 'Command not found' }, { quoted: mek })
    }
    const groups = {}
    for (const c of all) (groups[String(c.category || 'misc').toLowerCase()] ||= new Set()).add(c.pattern)
    const text = Object.keys(groups).sort().map((g) => `*${g.toUpperCase()}*\n${[...groups[g]].sort().map((n) => `• ${p}${n}`).join('\n')}`).join('\n\n')
    await conn.sendMessage(from, { text: `*AHMED-MD*\nPrefix: ${p || 'none'}\nCommands: ${all.length}\nUptime: ${secondsToHms(process.uptime())}\n\n${text}` }, { quoted: mek })
  })
