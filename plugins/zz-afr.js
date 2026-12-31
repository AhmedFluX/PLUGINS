
const { cmd } = require('../command');

const MAX_DURATION = 86400;

// ═══════════════════════════════════════
//          AHMED-MD AFTER READ
// ═══════════════════════════════════════

function parseDurationAndTarget(raw, currentChat) {
    let input = String(raw || '').trim();
    let target = currentChat;
    let number = '';

    // Extract destination number from the end
    const numberMatch = input.match(/(?:\+?\d{8,15})$/);

    if (numberMatch) {
        number = numberMatch[0].replace(/\D/g, '');
        input = input.slice(0, numberMatch.index).trim();

        if (number.length < 8 || number.length > 15) {
            throw new Error('Invalid phone number.');
        }

        target = number + '@s.whatsapp.net';
    }

    // Extract custom duration
    let secs = null;

    const durationMatch = input.match(
        /^(\d+)\s*(s|sec|secs|m|min|mins|h|hr|hrs)?\s+([\s\S]+)$/i
    );

    if (durationMatch) {
        let value = parseInt(durationMatch[1], 10);
        const unit = (durationMatch[2] || 's').toLowerCase();

        if (unit.startsWith('m')) value *= 60;
        if (unit.startsWith('h')) value *= 3600;

        secs = Math.max(1, Math.min(MAX_DURATION, value));
        input = durationMatch[3].trim();
    }

    const body = input;

    // Automatic duration based on message length
    if (secs === null) {
        secs = Math.max(5, Math.ceil(body.length / 20) + 4);
    }

    return { secs, body, target, number };
}

function formatDuration(secs) {
    if (secs >= 3600 && secs % 3600 === 0) {
        return `${secs / 3600} Hᴏᴜʀs`;
    }

    if (secs >= 60 && secs % 60 === 0) {
        return `${secs / 60} Mɪɴᴜᴛᴇs`;
    }

    return `${secs} Sᴇᴄᴏɴᴅs`;
}

function afterReadDesign(title, lines = []) {
    return `╭━━〔 ⏳ 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ 𝐀ꜰᴛᴇʀ Rᴇᴀᴅ
┃
${lines.map(line => `┃ ${line}`).join('\n')}
┃
╰━━━━━━━━━━━━━━━━━━╯
© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`;
}

async function sendReaction(conn, mek, emoji) {
    try {
        if (!mek?.key) return;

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
            return reply(
                afterReadDesign('Access', [
                    '❌ 𝐎ɴʟʏ 𝐁ᴏᴛ 𝐎ᴡɴᴇʀ 𝐂ᴀɴ 𝐔sᴇ 𝐓ʜɪs.'
                ])
            );
        }

        await sendReaction(conn, mek, '⌛');

        const {
            secs,
            body,
            target,
            number
        } = parseDurationAndTarget(text, from);

        if (!body) {
            await sendReaction(conn, mek, '❌');

            return reply(
                afterReadDesign('Help', [
                    '𝐔sᴀɢᴇ:',
                    '.afr Hello',
                    '.afr Hello 923XXXXXXXXX',
                    '.afr 10s Hello 923XXXXXXXXX',
                    '.afr 10m Hello 923XXXXXXXXX',
                    '.afr 2h Hello 923XXXXXXXXX',
                    '',
                    '𝐀ᴜᴛᴏ: 𝐁ᴀsᴇᴅ ᴏɴ 𝐌ᴇssᴀɢᴇ 𝐋ᴇɴɢᴛʜ',
                    '𝐌ᴀxɪᴍᴜᴍ: 24 Hᴏᴜʀs'
                ])
            );
        }

        // SEND ORIGINAL MESSAGE WITHOUT FOOTER OR DECORATION
        await conn.relayMessage(
            target,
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

        return reply(
            afterReadDesign('Sent', [
                '𝐒ᴛᴀᴛᴜs: 𝐒ᴇɴᴛ ✅',
                `𝐓ɪᴍᴇ: ${formatDuration(secs)}`,
                `𝐃ᴇsᴛɪɴᴀᴛɪᴏɴ: ${number || '𝐂ᴜʀʀᴇɴᴛ 𝐂ʜᴀᴛ'}`,
                '𝐅ᴏʀᴍᴀᴛ: 𝐀ꜰᴛᴇʀ Rᴇᴀᴅ'
            ])
        );

    } catch (error) {
        console.error('AHMED-MD AFTERREAD ERROR:', error);

        await sendReaction(conn, mek, '❌');

        return reply(
            afterReadDesign('Error', [
                '⚠️ 𝐅ᴀɪʟᴇᴅ 𝐓ᴏ 𝐒ᴇɴᴅ',
                String(error?.message || error).slice(0, 160)
            ])
        );
    }
});
