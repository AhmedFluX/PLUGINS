
// plugins/protect.js - ANTI-PAY + ANTI-GSTATUS + MANUAL DELETE
// AHMED-MD - PROTECT SYSTEM

const { cmd } = require('../command');

if (!global.db) global.db = {};
if (!global.db.antipay) global.db.antipay = {};
if (!global.db.antigstatus) global.db.antigstatus = {};
if (!global.db.groupDesc) global.db.groupDesc = {};

const FOOTER = "\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ";

const frame = (title, lines = []) => {
    return `╭━━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━━╮
┃
┃  ${title}
${lines.map(line => `┃  ${line}`).join('\n')}
┃
╰━━━━━━━━━━━━━━━━━━━━╯${FOOTER}`;
};

const errorFrame = (message) => frame("❌ ᴇʀʀᴏʀ", [`${message}`]);

// ============ 1. ANTI-PAY AUTO ============
cmd({
    pattern: "antipay",
    alias: ["antipayment"],
    desc: "Anti-Pay Auto On/Off",
    category: "group",
    react: "🛡️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isCreator, isBotAdmins, args, reply }) => {
    try {
        if (!isGroup) return reply(errorFrame("ɢʀᴏᴜᴘ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ."));
        if (!isAdmins && !isCreator) return reply(errorFrame("ᴀᴅᴍɪɴ ᴘᴇʀᴍɪssɪᴏɴ ʀᴇǫᴜɪʀᴇᴅ."));
        if (!isBotAdmins) return reply(errorFrame("ᴍᴀᴋᴇ ᴛʜᴇ ʙᴏᴛ ᴀɴ ᴀᴅᴍɪɴ ғɪʀsᴛ."));

        const action = (args[0] || "").toLowerCase();

        if (action === "on") {
            global.db.antipay[from] = true;
            return reply(frame("🛡️ ᴀɴᴛɪ-ᴘᴀʏ: ✅ ᴏɴ", [
                "ғᴀᴋᴇ ᴘᴀʏᴍᴇɴᴛ ᴘʀᴏᴛᴇᴄᴛɪᴏɴ ᴇɴᴀʙʟᴇᴅ."
            ]));
        }

        if (action === "off") {
            delete global.db.antipay[from];
            return reply(frame("🛡️ ᴀɴᴛɪ-ᴘᴀʏ: ❌ ᴏғғ"));
        }

        const status = global.db.antipay[from] ? "✅ ᴏɴ" : "❌ ᴏғғ";

        return reply(frame(`🛡️ ᴀɴᴛɪ-ᴘᴀʏ: ${status}`, [
            ".antipay on / .antipay off"
        ]));

    } catch (e) {
        return reply(errorFrame(e.message));
    }
});

// ============ 2. ANTI-GSTATUS AUTO ============
cmd({
    pattern: "antigstatus",
    alias: ["antigdesc", "antidesc"],
    desc: "Anti-GStatus Auto On/Off",
    category: "group",
    react: "🛡️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isCreator, isBotAdmins, args, reply }) => {
    try {
        if (!isGroup) return reply(errorFrame("ɢʀᴏᴜᴘ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ."));
        if (!isAdmins && !isCreator) return reply(errorFrame("ᴀᴅᴍɪɴ ᴘᴇʀᴍɪssɪᴏɴ ʀᴇǫᴜɪʀᴇᴅ."));
        if (!isBotAdmins) return reply(errorFrame("ᴍᴀᴋᴇ ᴛʜᴇ ʙᴏᴛ ᴀɴ ᴀᴅᴍɪɴ ғɪʀsᴛ."));

        const action = (args[0] || "").toLowerCase();

        if (action === "on") {
            try {
                const metadata = await conn.groupMetadata(from);
                global.db.groupDesc[from] = metadata.desc || "";
            } catch (e) {}

            global.db.antigstatus[from] = true;

            return reply(frame("🛡️ ᴀɴᴛɪ-ɢsᴛᴀᴛᴜs: ✅ ᴏɴ", [
                "ɢʀᴏᴜᴘ ᴅᴇsᴄʀɪᴘᴛɪᴏɴ ᴘʀᴏᴛᴇᴄᴛɪᴏɴ ᴇɴᴀʙʟᴇᴅ."
            ]));
        }

        if (action === "off") {
            delete global.db.antigstatus[from];
            return reply(frame("🛡️ ᴀɴᴛɪ-ɢsᴛᴀᴛᴜs: ❌ ᴏғғ"));
        }

        const status = global.db.antigstatus[from] ? "✅ ᴏɴ" : "❌ ᴏғғ";

        return reply(frame(`🛡️ ᴀɴᴛɪ-ɢsᴛᴀᴛᴜs: ${status}`, [
            ".antigstatus on / .antigstatus off"
        ]));

    } catch (e) {
        return reply(errorFrame(e.message));
    }
});

// ============ 3. PROTECT - BOTH SYSTEMS ============
cmd({
    pattern: "protect",
    alias: ["antip", "antiprotect"],
    desc: "Anti-Pay + Anti-GStatus On/Off",
    category: "group",
    react: "🔰",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isCreator, isBotAdmins, args, reply }) => {
    try {
        if (!isGroup) return reply(errorFrame("ɢʀᴏᴜᴘ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ."));
        if (!isAdmins && !isCreator) return reply(errorFrame("ᴀᴅᴍɪɴ ᴘᴇʀᴍɪssɪᴏɴ ʀᴇǫᴜɪʀᴇᴅ."));
        if (!isBotAdmins) return reply(errorFrame("ᴍᴀᴋᴇ ᴛʜᴇ ʙᴏᴛ ᴀɴ ᴀᴅᴍɪɴ ғɪʀsᴛ."));

        const action = (args[0] || "").toLowerCase();

        if (action === "on") {
            global.db.antipay[from] = true;
            global.db.antigstatus[from] = true;

            try {
                const metadata = await conn.groupMetadata(from);
                global.db.groupDesc[from] = metadata.desc || "";
            } catch (e) {}

            return reply(frame("🔰 ᴘʀᴏᴛᴇᴄᴛ: ✅ ᴏɴ", [
                "✅ ᴀɴᴛɪ-ᴘᴀʏ: ᴏɴ",
                "✅ ᴀɴᴛɪ-ɢsᴛᴀᴛᴜs: ᴏɴ"
            ]));
        }

        if (action === "off") {
            delete global.db.antipay[from];
            delete global.db.antigstatus[from];

            return reply(frame("🔰 ᴘʀᴏᴛᴇᴄᴛ: ❌ ᴏғғ", [
                "ᴀɴᴛɪ-ᴘᴀʏ ᴀɴᴅ ᴀɴᴛɪ-ɢsᴛᴀᴛᴜs ᴅɪsᴀʙʟᴇᴅ."
            ]));
        }

        return reply(frame("🔰 ᴘʀᴏᴛᴇᴄᴛ sʏsᴛᴇᴍ", [
            ".protect on / .protect off",
            ".antip on / .antip off"
        ]));

    } catch (e) {
        return reply(errorFrame(e.message));
    }
});

// ============ 4. DELPAY - MANUAL DELETE PAY MSG ============
cmd({
    pattern: "delpay",
    alias: ["delpayment", "delfakepay"],
    desc: "Reply to a message to delete it",
    category: "group",
    react: "🗑️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isCreator, isBotAdmins, reply }) => {
    try {
        if (!isGroup) return reply(errorFrame("ɢʀᴏᴜᴘ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ."));
        if (!isAdmins && !isCreator) return reply(errorFrame("ᴀᴅᴍɪɴ ᴘᴇʀᴍɪssɪᴏɴ ʀᴇǫᴜɪʀᴇᴅ."));
        if (!isBotAdmins) return reply(errorFrame("ᴍᴀᴋᴇ ᴛʜᴇ ʙᴏᴛ ᴀɴ ᴀᴅᴍɪɴ ғɪʀsᴛ."));

        // Quoted message check
        const quoted = mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const quotedKey = mek.message?.extendedTextMessage?.contextInfo;

        if (!quoted || !quotedKey?.quotedMessage) {
            return reply(frame("❌ ʀᴇᴘʟʏ ʀᴇǫᴜɪʀᴇᴅ", [
                "ʀᴇᴘʟʏ ᴛᴏ ᴛʜᴇ ᴍᴇssᴀɢᴇ ʏᴏᴜ ᴡᴀɴᴛ ᴛᴏ ᴅᴇʟᴇᴛᴇ.",
                "ᴛʜᴇɴ ᴛʏᴘᴇ .delpay"
            ]));
        }

        // Build quoted message key
        const delKey = {
            remoteJid: from,
            fromMe: quotedKey.participant ? false : false,
            id: quotedKey.stanzaId,
            participant: quotedKey.participant
        };

        // Delete message
        await conn.sendMessage(from, { delete: delKey }).catch(async () => {
            await conn.sendMessage(from, {
                delete: {
                    remoteJid: from,
                    id: quotedKey.stanzaId,
                    participant: quotedKey.participant
                }
            });
        });

        return reply(frame("🗑️ ᴍᴇssᴀɢᴇ ᴅᴇʟᴇᴛᴇᴅ", [
            "ᴛʜᴇ ʀᴇᴘʟɪᴇᴅ ᴍᴇssᴀɢᴇ ᴡᴀs ᴅᴇʟᴇᴛᴇᴅ."
        ]));

    } catch (e) {
        console.log("DelPay Error:", e);
        return reply(errorFrame(`ᴅᴇʟᴇᴛɪᴏɴ ғᴀɪʟᴇᴅ: ${e.message}`));
    }
});

// ============ 5. DELGS - MANUAL DELETE GROUP STATUS ============
cmd({
    pattern: "delgs",
    alias: ["delgstatus", "delstatus", "deldesc"],
    desc: "Delete replied message and clear group description",
    category: "group",
    react: "🗑️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isCreator, isBotAdmins, reply }) => {
    try {
        if (!isGroup) return reply(errorFrame("ɢʀᴏᴜᴘ ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ."));
        if (!isAdmins && !isCreator) return reply(errorFrame("ᴀᴅᴍɪɴ ᴘᴇʀᴍɪssɪᴏɴ ʀᴇǫᴜɪʀᴇᴅ."));
        if (!isBotAdmins) return reply(errorFrame("ᴍᴀᴋᴇ ᴛʜᴇ ʙᴏᴛ ᴀɴ ᴀᴅᴍɪɴ ғɪʀsᴛ."));

        const quotedKey = mek.message?.extendedTextMessage?.contextInfo;
        const hasReply = quotedKey?.stanzaId;

        // 1. Delete replied message if provided
        if (hasReply) {
            const delKey = {
                remoteJid: from,
                id: quotedKey.stanzaId,
                participant: quotedKey.participant
            };

            await conn.sendMessage(from, { delete: delKey }).catch(() => {});
        }

        // 2. Clear group description
        await conn.groupUpdateDescription(from, "").catch(async (e) => {
            console.log("DelGS Desc Clear Fail:", e.message);
        });

        // Clear saved description
        global.db.groupDesc[from] = "";

        return reply(frame("🗑️ ɢʀᴏᴜᴘ ᴅᴇsᴄʀɪᴘᴛɪᴏɴ ᴄʟᴇᴀʀᴇᴅ", [
            ...(hasReply ? ["ʀᴇᴘʟɪᴇᴅ ᴍᴇssᴀɢᴇ ᴅᴇʟᴇᴛᴇᴅ."] : []),
            "ɢʀᴏᴜᴘ ᴅᴇsᴄʀɪᴘᴛɪᴏɴ ᴡᴀs ᴄʟᴇᴀʀᴇᴅ."
        ]));

    } catch (e) {
        console.log("DelGS Error:", e);
        return reply(errorFrame(`ᴅᴇʟᴇᴛɪᴏɴ ғᴀɪʟᴇᴅ: ${e.message}`));
    }
});
