
const { cmd } = require('../command');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../lib/antistatus.json');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

const frame = (message) => `
╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
${message.split('\n').map(line => `┃ ${line}`).join('\n')}
┃
╰━━━━━━━━━━━━━━━━━━━━╯
${FOOTER}
`;

function loadDB() {
    try {
        if (!fs.existsSync(dbPath)) {
            return { modes: {}, warns: {} };
        }

        const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

        return {
            modes: data.modes || {},
            warns: data.warns || {}
        };
    } catch (error) {
        console.error('ANTISTATUS DB ERROR:', error);
        return { modes: {}, warns: {} };
    }
}

function saveDB(data) {
    const directory = path.dirname(dbPath);

    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
    }

    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function normalizeJid(jid) {
    if (!jid) return '';

    return String(jid)
        .toLowerCase()
        .trim()
        .split(':')[0];
}

async function checkGroupAdmin(conn, from, mek, m) {
    try {
        const metadata = await conn.groupMetadata(from);

        const senderIds = [
            m?.sender,
            mek?.key?.participant,
            mek?.key?.participantAlt,
            mek?.participant,
            mek?.key?.remoteJid
        ].filter(Boolean).map(normalizeJid);

        const participants = metadata.participants || [];

        const participant = participants.find(p => {
            const participantIds = [
                p.id,
                p.lid,
                p.phoneNumber
            ].filter(Boolean).map(normalizeJid);

            return senderIds.some(sender =>
                participantIds.includes(sender)
            );
        });

        const ownerIds = [
            metadata.owner,
            metadata.subjectOwner
        ].filter(Boolean).map(normalizeJid);

        const isGroupOwner = ownerIds.some(owner =>
            senderIds.includes(owner)
        );

        const isAdmin = participant &&
            ['admin', 'superadmin'].includes(participant.admin);

        console.log('ANTISTATUS ADMIN CHECK:', {
            group: from,
            senderIds,
            participant,
            groupOwner: metadata.owner,
            isGroupOwner,
            isAdmin
        });

        return Boolean(isGroupOwner || isAdmin);

    } catch (error) {
        console.error('ANTISTATUS ADMIN ERROR:', error);
        return false;
    }
}

cmd({
    pattern: 'antistatus',
    desc: 'Anti group status protection',
    category: 'group',
    react: '🛡️',
    filename: __filename
}, async (conn, mek, m, {
    from,
    q,
    reply,
    isGroup
}) => {
    try {
        if (!isGroup) {
            return reply(frame(
                '❌ ᴛʜɪs ᴄᴏᴍᴍᴀɴᴅ ᴏɴʟʏ ᴡᴏʀᴋs ɪɴ ɢʀᴏᴜᴘs.'
            ));
        }

        const allowed = await checkGroupAdmin(
            conn,
            from,
            mek,
            m
        );

        if (!allowed) {
            return reply(frame(
                '❌ ᴏɴʟʏ ɢʀᴏᴜᴘ ᴀᴅᴍɪɴs ᴄᴀɴ ᴜsᴇ ᴛʜɪs ᴄᴏᴍᴍᴀɴᴅ.'
            ));
        }

        const arg = (q || '').trim().toLowerCase();
        const db = loadDB();

        if (arg === 'on' || arg === 'null') {
            db.modes[from] = 'null';
            saveDB(db);

            return reply(frame(
                '✅ ᴀɴᴛɪ sᴛᴀᴛᴜs ᴇɴᴀʙʟᴇᴅ\n' +
                'ᴍᴏᴅᴇ: ᴅᴇʟᴇᴛᴇ'
            ));
        }

        if (arg === 'warn') {
            db.modes[from] = 'warn';
            saveDB(db);

            return reply(frame(
                '✅ ᴀɴᴛɪ sᴛᴀᴛᴜs ᴇɴᴀʙʟᴇᴅ\n' +
                'ᴍᴏᴅᴇ: ᴡᴀʀɴ + ᴅᴇʟᴇᴛᴇ'
            ));
        }

        if (arg === 'kick') {
            db.modes[from] = 'kick';
            saveDB(db);

            return reply(frame(
                '✅ ᴀɴᴛɪ sᴛᴀᴛᴜs ᴇɴᴀʙʟᴇᴅ\n' +
                'ᴍᴏᴅᴇ: ᴋɪᴄᴋ + ᴅᴇʟᴇᴛᴇ'
            ));
        }

        if (arg === 'off') {
            delete db.modes[from];
            db.warns[from] = {};
            saveDB(db);

            return reply(frame(
                '❌ ᴀɴᴛɪ sᴛᴀᴛᴜs ᴅɪsᴀʙʟᴇᴅ'
            ));
        }

        if (arg === 'reset') {
            db.warns[from] = {};
            saveDB(db);

            return reply(frame(
                '✅ ᴀʟʟ ɢʀᴏᴜᴘ ᴡᴀʀɴɪɴɢs ʀᴇsᴇᴛ'
            ));
        }

        const mode = db.modes[from];

        const status = mode
            ? `✅ ᴏɴ — ${mode.toUpperCase()}`
            : '❌ ᴏғғ';

        return reply(frame(
            `🛡️ ᴀɴᴛɪ sᴛᴀᴛᴜs: ${status}\n\n` +
            'ᴜsᴀɢᴇ:\n' +
            '.antistatus on — ᴅᴇʟᴇᴛᴇ\n' +
            '.antistatus warn — ᴡᴀʀɴ + ᴅᴇʟᴇᴛᴇ\n' +
            '.antistatus kick — ᴋɪᴄᴋ + ᴅᴇʟᴇᴛᴇ\n' +
            '.antistatus off — ᴅɪsᴀʙʟᴇ\n' +
            '.antistatus reset — ʀᴇsᴇᴛ ᴡᴀʀɴs'
        ));

    } catch (error) {
        console.error('AHMED-MD ANTISTATUS ERROR:', error);

        return reply(frame(
            `❌ ᴄᴏᴍᴍᴀɴᴅ ғᴀɪʟᴇᴅ\n\n${error.message}`
        ));
    }
});
