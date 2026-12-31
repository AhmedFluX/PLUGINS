// plugins/viewonce.js

const { cmd } = require("../command");
const config = require("../config");
const {
  downloadContentFromMessage,
  extractMessageContent,
} = require("@whiskeysockets/baileys");

const FOOTER =
  "\n\n© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ";

function unwrapContent(content) {
  if (!content || typeof content !== "object") return null;

  content = extractMessageContent(content) || content;

  const wrappers = [
    "viewOnceMessage",
    "viewOnceMessageV2",
    "viewOnceMessageV2Extension",
    "ephemeralMessage",
  ];

  for (let i = 0; i < 10; i++) {
    content = extractMessageContent(content) || content;

    const key = wrappers.find((name) => content?.[name]?.message);
    if (!key) break;

    content = content[key].message;
  }

  return extractMessageContent(content) || content;
}

function getQuotedCandidates(quoted) {
  if (!quoted) return [];

  return [
    quoted?.message,
    quoted?.msg,
    quoted?.rawMessage,
    quoted?.data?.message,
    quoted?._data?.message,
    quoted?._data,
    quoted?.data,
    quoted,
  ].filter(Boolean);
}

function findMedia(quoted) {
  for (const candidate of getQuotedCandidates(quoted)) {
    const content = unwrapContent(candidate?.message || candidate);
    if (!content) continue;

    for (const mediaType of [
      "imageMessage",
      "videoMessage",
      "audioMessage",
    ]) {
      if (content[mediaType]) {
        return {
          mediaType,
          media: content[mediaType],
        };
      }
    }
  }

  return null;
}

async function downloadQuotedMedia(quoted) {
  const found = findMedia(quoted);

  if (!found) {
    throw new Error(
      "Quoted message se image, video, ya audio data nahi mila. Message ko directly reply karke command chalayein."
    );
  }

  const { mediaType, media } = found;
  const mediaKind = mediaType.replace("Message", "");
  const stream = await downloadContentFromMessage(media, mediaKind);

  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);

  return {
    buffer: Buffer.concat(chunks),
    mediaType,
    media,
  };
}

function makeCaption(media, quoted, userConfig) {
  const description =
    userConfig?.DESCRIPTION || config?.DESCRIPTION || "";
  const originalCaption = media?.caption || quoted?.text || "";

  return [
    originalCaption,
    description ? `> ${description}` : "",
    FOOTER,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function makeMediaMessage(mediaType, buffer, media, caption) {
  if (mediaType === "imageMessage") {
    return {
      image: buffer,
      caption,
      mimetype: media?.mimetype || "image/jpeg",
    };
  }

  if (mediaType === "videoMessage") {
    return {
      video: buffer,
      caption,
      mimetype: media?.mimetype || "video/mp4",
    };
  }

  if (mediaType === "audioMessage") {
    return {
      audio: buffer,
      mimetype: media?.mimetype || "audio/ogg; codecs=opus",
      ptt: Boolean(media?.ptt),
    };
  }

  throw new Error("Sirf image, video, aur audio supported hain.");
}

async function processViewOnce({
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
      { text: `📛 ʏᴇʜ ᴏᴡɴᴇʀ-ᴏɴʟʏ ᴄᴏᴍᴍᴀɴᴅ ʜᴀɪ.${FOOTER}` },
      { quoted: message }
    );
  }

  if (!match?.quoted) {
    return client.sendMessage(
      from,
      { text: `🍁 ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇssᴀɢᴇ ᴘᴀʀ ʀᴇᴘʟʏ ᴋᴀʀᴋᴇ ᴄᴏᴍᴍᴀɴᴅ ᴄʜᴀʟᴀᴇɪɴ.${FOOTER}` },
      { quoted: message }
    );
  }

  const { buffer, mediaType, media } =
    await downloadQuotedMedia(match.quoted);

  const caption = makeCaption(media, match.quoted, userConfig);
  const mediaMessage = makeMediaMessage(
    mediaType,
    buffer,
    media,
    caption
  );

  await client.sendMessage(
    destination,
    mediaMessage,
    destination === from ? { quoted: message } : undefined
  );

  return client.sendMessage(
    from,
    { text: `✅ ᴍᴇᴅɪᴀ ꜱᴜᴄᴄᴇssꜰᴜʟʟʏ ꜱᴇɴᴛ.${FOOTER}` },
    { quoted: message }
  );
}

cmd(
  {
    pattern: "vv",
    alias: ["viewonce", "retrieve"],
    react: "🐳",
    desc: "Retrieve quoted view-once media",
    category: "owner",
    filename: __filename,
  },
  async (client, message, match, { from, isCreator, userConfig }) => {
    try {
      await processViewOnce({
        client,
        message,
        match,
        from,
        isCreator,
        userConfig,
        destination: from,
      });
    } catch (error) {
      console.error("VV plugin error:", error);

      await client.sendMessage(
        from,
        {
          text: `❌ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ᴅᴏᴡɴʟᴏᴀᴅ ɴᴀʜɪɴ ʜᴜᴀ:\n${error.message || "Unknown error"}${FOOTER}`,
        },
        { quoted: message }
      );
    }
  }
);

cmd(
  {
    pattern: "vv2",
    alias: ["wah", "ohh", "oho", "nice", "ok"],
    desc: "Send quoted view-once media to owner DM",
    category: "owner",
    filename: __filename,
  },
  async (client, message, match, { from, isCreator, userConfig }) => {
    try {
      if (!isCreator) return;

      // If your bot stores owner number in config, use it here.
      const configuredOwner = config?.OWNER_NUMBER
        ? String(config.OWNER_NUMBER).replace(/\D/g, "") + "@s.whatsapp.net"
        : null;

      const ownerJid =
        configuredOwner ||
        client?.user?.id?.split(":")[0] ||
        message?.key?.participant ||
        message?.participant;

      if (!ownerJid) {
        throw new Error("Owner JID nahi mila. Config mein OWNER_NUMBER set karein.");
      }

      await processViewOnce({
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
      console.error("VV2 plugin error:", error);

      await client.sendMessage(
        from,
        {
          text: `❌ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴍᴇᴅɪᴀ ᴅᴏᴡɴʟᴏᴀᴅ ɴᴀʜɪɴ ʜᴜᴀ:\n${error.message || "Unknown error"}${FOOTER}`,
        },
        { quoted: message }
      );
    }
  }
);
