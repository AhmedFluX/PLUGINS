const { cmd } = require('../command')

const FOOTER = "\n\n© ᴘᴏᴡᴇʀᴇᴅ ʙʏ ᴀʜᴍᴇᴅ-ᴍᴅ";

cmd({
    pattern: 'gcss',
    desc: 'ᴜᴘᴅᴀᴛᴇ ᴀʟʟ ɢʀᴏᴜᴘs sᴛᴀᴛᴜs',
    category: 'owner',
    react: '📢',
    filename: __filename
}, async (conn, mek, m, { reply, isCreator, isOwner, quoted }) => {
    try {
        // ─── ғɪxᴇᴅ ᴏᴡɴᴇʀ ᴄʜᴇᴄᴋ ───
        const isBotOwner = isCreator || isOwner;
        if (!isBotOwner) return reply('*❌ ᴏɴʟʏ ᴏᴡɴᴇʀ ᴄᴀɴ ᴜsᴇ ᴛʜɪs ᴄᴏᴍᴍᴀɴᴅ*' + FOOTER);

        if (!quoted) {
            return reply(
`╭━━〔 📢 ᴀʜᴍᴇᴅ-ᴍᴅ ɢᴄ sᴛᴀᴛᴜs 〕━━╮
┃
┃ ❌ ʀᴇᴘʟʏ ᴛᴏ ᴀɴʏ ᴍᴇssᴀɢᴇ ᴀɴᴅ ᴛʏᴘᴇ:
┃ ✦ .ɢᴄss
┃
┃ ᴇxᴀᴍᴘʟᴇ: ʀᴇᴘʟʏ ᴛᴏ ᴀɴʏ ᴛᴇxᴛ
┃ ᴀɴᴅ ᴛʏᴘᴇ .ɢᴄss, ᴛʜᴀᴛ ᴛᴇxᴛ
┃ ᴡɪʟʟ ʙᴇ sᴇᴛ ᴀs sᴛᴀᴛᴜs ᴏғ
┃ ᴀʟʟ ɢʀᴏᴜᴘs.
┃
╰━━━━━━━━━━━━━━━━━━━━╯` + FOOTER
            )
        }

        const groupsObj = await conn.groupFetchAllParticipating()
        const groups = Object.values(groupsObj)

        if (!groups.length) return reply('*❌ ʙᴏᴛ ɪs ɴᴏᴛ ɪɴ ᴀɴʏ ɢʀᴏᴜᴘ*' + FOOTER);

        const statusText = quoted.text || quoted.body || quoted.msg || '';

        if (!statusText) return reply('*❌ ᴛᴇxᴛ ɪs ʀᴇǫᴜɪʀᴇᴅ ғᴏʀ sᴛᴀᴛᴜs*' + FOOTER);

        await reply(`*⏳ ᴜᴘᴅᴀᴛɪɴɢ sᴛᴀᴛᴜs ᴏғ ${groups.length} ɢʀᴏᴜᴘs...*` + FOOTER);

        let updated = 0

        for (const g of groups) {
            try {
                await conn.groupUpdateDescription(g.id, statusText)
                updated++
            } catch (e) {
                console.log('ᴀʜᴍᴇᴅ-ᴍᴅ ɢᴄss sᴋɪᴘ:', g.id, e.message)
            }
        }

        await reply(
`╭━━〔 ✅ ᴀʜᴍᴇᴅ-ᴍᴅ ɢᴄ sᴛᴀᴛᴜs 〕━━╮
┃
┃ ✅ sᴛᴀᴛᴜs ᴜᴘᴅᴀᴛᴇᴅ: ${updated}/${groups.length} ɢʀᴏᴜᴘs
┃ 📝 ɴᴇᴡ sᴛᴀᴛᴜs: ${statusText}
┃
╰━━━━━━━━━━━━━━━━━━━━╯` + FOOTER
        )

    } catch (e) {
        console.log('ᴀʜᴍᴇᴅ-ᴍᴅ ɢᴄss ᴇʀʀᴏʀ:', e)
        reply(`*❌ ɢᴄ sᴛᴀᴛᴜs ғᴀɪʟᴇᴅ*\n\n${e.message}` + FOOTER)
    }
})
