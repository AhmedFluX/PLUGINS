// plugins/viewonce.js
const { cmd } = require("../command");
const config = require("../config");
const {
  downloadContentFromMessage,
  extractMessageContent,
} = require("@whiskeysockets/baileys");

const FOOTER =
  "\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ";

function getQuotedMessage(quoted) {
  return quoted?.message || quoted?.msg || quoted;
}

function findMedia(quoted) {
  let content = getQuotedMessage(quoted);
  content = extractMessageContent(content) || content;

  // Unwrap view-once and ephemeral message wrappers.
  for (let i = 0; i < 6 && content; i++) {
    const wrapperKey = [
      "viewOnceMessage",
      "viewOnceMessageV2",
      "viewOnceMessageV2Extension",
      "ephemeralMessage",
    ].find((key) => content[key]?.message);

    if (!wrapperKey) break;

    content = content[wrapperKey].message;
    content = extractMessageContent(content) || content;
  }

  for (const mediaType of ["imageMessage", "videoMessage", "audioMessage"]) {
    if (content?.[mediaType]) {
      return { mediaType, media: content[mediaType] };
    }
  }

  return null;
}

async function downloadQuotedMedia(quoted) {
  const found = findMedia(quoted);

  if (!found) {
    throw new Error("ɴᴏ ꜱᴜᴘᴘᴏʀᴛᴇᴅ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ꜰᴏᴜɴᴅ.");
  }

  const { mediaType, media } = found;
  const stream = await downloadContentFromMessage(
    media,
    mediaType.replace("Message", "")
  );

  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  return { buffer: Buffer.concat(chunks), mediaType, media };
}

function getCaption(media, quoted, userConfig) {
  const description =
    userConfig?.DESCRIPTION || config?.DESCRIPTION || "";

  const caption = media?.caption || quoted?.text || "";
  const suffix = description ? `\n\n> ${description}` : "";

  return `${caption}${suffix}${FOOTER}`;
}

function makeMediaContent(mediaType, buffer, media, caption) {
  switch (mediaType) {
    case "imageMessage":
      return {
        image: buffer,
        caption,
        mimetype: media?.mimetype || "image/jpeg",
      };

    case "videoMessage":
      return {
        video: buffer,
        caption,
        mimetype: media?.mimetype || "video/mp4",
      };

    case "audioMessage":
      return {
        audio: buffer,
        mimetype: media?.mimetype || "audio/ogg; codecs=opus",
        ptt: Boolean(media?.ptt),
      };

    default:
      throw new Error("ᴏɴʟʏ ɪᴍᴀɢᴇ, ᴠɪᴅᴇᴏ, ᴀɴᴅ ᴀᴜᴅɪᴏ ᴀʀᴇ ꜱᴜᴘᴘᴏʀᴛᴇᴅ.");
  }
}

async function handleViewOnce({
  client,
  message,
  match,
  from,
  isCreator,
  userConfig,
  destination,
  silentIfNotOwner = false,
}) {
  if (!isCreator) {
    if (silentIfNotOwner) return;

    return client.sendMessage(
      from,
      { text: `📛 ᴛʜɪꜱ ɪꜱ ᴀɴ ᴏᴡɴᴇʀ-ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ.${FOOTER}` },
      { quoted: message }
    );
  }

  if (!match?.quoted) {
    return client.sendMessage(
      from,
      { text: `🍁 ʀᴇᴘʟʏ ᴛᴏ ᴀ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇꜱꜱᴀɢᴇ.${FOOTER}` },
      { quoted: message }
    );
  }

  const { buffer, mediaType, media } = await downloadQuotedMedia(match.quoted);
  const caption = getCaption(media, match.quoted, userConfig);
  const content = makeMediaContent(mediaType, buffer, media, caption);

  // Only quote the command message when sending back into the same chat.
  const options = destination === from ? { quoted: message } : undefined;

  await client.sendMessage(destination, content, options);

  return client.sendMessage(
    from,
    { text: `✅ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ᴘʀᴏᴄᴇꜱꜱᴇᴅ.${FOOTER}` },
    { quoted: message }
  );
}

cmd({
  pattern: "vv",
  alias: ["viewonce", "retrieve"],
  react: "🐳",
  desc: "Owner only - retrieve quoted view-once media",
  category: "owner",
  filename: __filename,
}, async (client, message, match, { from, isCreator, userConfig }) => {
  try {
    await handleViewOnce({
      client,
      message,
      match,
      from,
      isCreator,
      userConfig,
      destination: from,
    });
  } catch (error) {
    console.error("vv error:", error);

    await client.sendMessage(
      from,
      {
        text: `❌ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ᴅᴏᴡɴʟᴏᴀᴅ ɴᴀʜɪɴ ʜᴜᴀ:\n${error.message || "ᴜɴᴋɴᴏᴡɴ ᴇʀʀᴏʀ"}${FOOTER}`,
      },
      { quoted: message }
    );
  }
});

cmd({
  pattern: "vv2",
  alias: ["wah", "ohh", "oho", "🙂", "😂", "❤️", "💋", "🥵", "🌚", "😒", "nice", "ok"],
  desc: "Owner only - send quoted view-once media to owner DM",
  category: "owner",
  filename: __filename,
}, async (client, message, match, { from, isCreator, userConfig }) => {
  try {
    if (!isCreator) return;

    const ownerJid =
      client?.user?.id?.split(":")[0] ||
      message?.key?.participant ||
      message?.participant;

    if (!ownerJid) {
      throw new Error("ᴄᴏᴜʟᴅ ɴᴏᴛ ɪᴅᴇɴᴛɪꜰʏ ᴏᴡɴᴇʀ ᴅᴍ.");
    }

    await handleViewOnce({
      client,
      message,
      match,
      from,
      isCreator,
      userConfig,
      destination: ownerJid,
      silentIfNotOwner: true,
    });
  } catch (error) {
    console.error("vv2 error:", error);

    await client.sendMessage(
      from,
      {
        text: `❌ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ᴅᴏᴡɴʟᴏᴀᴅ ɴᴀʜɪɴ ʜᴜᴀ:\n${error.message || "ᴜɴᴋɴᴏᴡɴ ᴇʀʀᴏʀ"}${FOOTER}`,
      },
      { quoted: message }
    );
  }
});
