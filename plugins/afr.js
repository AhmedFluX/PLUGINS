
const { cmd } = require('../command');

// ═══════════════════════════════════════
//  AHMED-MD | AFTER READ
// ═══════════════════════════════════════

function parseDurationAndText(raw) {
    const s = String(raw || '').trim();

    if (!s) return { secs: 5, body: '' };

    const lead = s.match(
        /^(\d+)\s*(s|sec|secs|m|min|mins)?\s+([\s\S]+)$/i
    );

    if (lead) {
        let secs = parseInt(lead[1], 10);
        const unit = (lead[2] || 's').toLowerCase();

        if (unit.startsWith('m')) secs *= 60;

        secs = Math.max(1, Math.min(86400, secs));

        return {
            secs,
            body: lead[3].trim()
        };
    }

    const onlyNum = s.match(
        /^(\d+)\s*(s|sec|secs|m|min|mins)?$/i
    );

    if (onlyNum) {
        let secs = parseInt(onlyNum[1], 10);
        const unit = (onlyNum[2] || 's').toLowerCase();

        if (unit.startsWith('m')) secs *= 60;

        secs = Math.max(1, Math.min(86400, secs));

        return { secs, body: '' };
    }

    return { secs: 5, body: s };
}

async function sendReaction(conn, mek, emoji) {
    if (!mek?.key) return;

    try {
        await conn.sendMessage(mek.key.remoteJid, {
            react: {
                text: emoji,
                key: mek.key
            }
        });
    } catch (_) {}
}

cmd({
    pattern: 'afterread',
    alias: ['afr'],
    desc: 'Send a message that disappears after being read',
    category: 'owner',
    react: '⌛',
    filename: __filename
}, async (conn, mek, m, {
    from,
    text,
    reply,
    isCreator,
    isRealOwner
}) => {
    try {
        // OWNER CHECK
        if (!isCreator && !isRealOwner) {
            return reply('❌ 𝐎ɴʟʏ 𝐎ᴡɴᴇʀ 𝐂ᴀɴ 𝐔sᴇ 𝐓ʜɪs 𝐂ᴏᴍᴍᴀɴᴅ.');
        }

        await sendReaction(conn, mek, '⌛');

        const { secs, body } = parseDurationAndText(text);

        if (!body) {
            await sendReaction(conn, mek, '❌');

            return reply(
`╭━━〔 ⏳ 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ 𝐀ꜰᴛᴇʀ Rᴇᴀᴅ
┃
┃ 𝐔sᴀɢᴇ:
┃ .afr Hello
┃ .afr 10 Hello
┃ .afr 2m Hello
┃ .afterread 30s Message
┃
┃ 𝐃ᴇꜰᴀᴜʟᴛ: 5 Sᴇᴄᴏɴᴅs
┃ 𝐌ᴀxɪᴍᴜᴍ: 24 Hᴏᴜʀs
┃
╰━━━━━━━━━━━━━━━━━━╯
© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
            );
        }

        // SEND AFTER-READ MESSAGE
        await conn.relayMessage(
            from,
            {
                extendedTextMessage: {
                    text: body,
                    previewType: 0,
                    contextInfo: {
                        expiration: 0,
                        ephemeralSettingTimestamp: Date.now(),
                        disappearingMode: {
                            initiator: 0,
                            trigger: 1
                        },
                        afterReadDuration: secs
                    },
                    inviteLinkGroupTypeV2: 0
                }
            },
            {}
        );

        await sendReaction(conn, mek, '✅');

    } catch (error) {
        console.error(
            'AHMED-MD AFTERREAD ERROR:',
            error
        );

        await sendReaction(conn, mek, '❌');

        return reply(
`╭━━〔 ⚠️ 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ 𝐀ꜰᴛᴇʀ Rᴇᴀᴅ Eʀʀᴏʀ
┃
┃ ${String(error?.message || error).slice(0, 180)}
┃
╰━━━━━━━━━━━━━━━━━━╯
© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
        );
    }
});
