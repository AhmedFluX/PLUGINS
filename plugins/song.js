
const { cmd } = require('../command');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';
const BASE = 'https://archive.org';

const MAX_SIZE = 100 * 1024 * 1024;
const TIMEOUT = 25000;

const LICENSED = /creativecommons\.org\/(?:licenses\/(?:by|by-sa)\/(?:1\.0|2\.0|2\.5|3\.0|4\.0)|publicdomain\/(?:zero|mark)\/1\.0)/i;

const HEADER = 
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃       ᴀᴜᴅɪᴏ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ
┃
╰━━━━━━━━━━━━━━━━━━╯`;

async function getJSON(url) {
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'AHMED-MD/1.0',
            'Accept': 'application/json'
        },
        signal: AbortSignal.timeout(TIMEOUT)
    });

    if (!response.ok) {
        throw new Error(`SOURCE_ERROR_${response.status}`);
    }

    return response.json();
}

function validLicense(value) {
    if (Array.isArray(value)) {
        return value.some(validLicense);
    }

    return typeof value === 'string' &&
        LICENSED.test(value);
}

function safeText(value) {
    return String(value || 'Unknown')
        .replace(/[\r\n]/g, ' ')
        .replace(/[\u0000-\u001F]/g, '')
        .slice(0, 180);
}

function parseArchiveURL(input) {
    try {
        const url = new URL(input);

        if (
            url.protocol !== 'https:' ||
            !['archive.org', 'www.archive.org'].includes(url.hostname)
        ) {
            return null;
        }

        const parts = url.pathname.split('/').filter(Boolean);

        if (
            !['details', 'download'].includes(parts[0]) ||
            !parts[1] ||
            !/^[a-zA-Z0-9._-]{1,120}$/.test(parts[1])
        ) {
            return null;
        }

        return {
            id: parts[1],
            file: parts[0] === 'download' ? parts[2] : null
        };
    } catch {
        return null;
    }
}

function escapeSearch(value) {
    return value.replace(
        /([+\-&|!(){}\[\]^"~*?:\\/])/g,
        '\\$1'
    );
}

async function searchAudio(query) {
    const term = escapeSearch(query);

    const searchURL = new URL('/advancedsearch.php', BASE);

    searchURL.searchParams.set(
        'q',
        `mediatype:audio AND (title:"${term}" OR creator:"${term}")`
    );

    searchURL.searchParams.append('fl[]', 'identifier');
    searchURL.searchParams.append('fl[]', 'title');
    searchURL.searchParams.append('fl[]', 'creator');
    searchURL.searchParams.append('fl[]', 'licenseurl');

    searchURL.searchParams.set('rows', '10');
    searchURL.searchParams.set('page', '1');
    searchURL.searchParams.set('output', 'json');

    const data = await getJSON(searchURL.toString());

    return data?.response?.docs || [];
}

async function getItem(identifier) {
    return getJSON(
        `${BASE}/metadata/${encodeURIComponent(identifier)}`
    );
}

function chooseAudio(metadata, requestedFile) {
    const files = metadata.files || [];

    let candidates = files.filter(file => {
        const name = String(file.name || '');

        return (
            /\.(mp3|ogg)$/i.test(name) &&
            !name.includes('/') &&
            Number(file.size) > 0 &&
            Number(file.size) <= MAX_SIZE
        );
    });

    if (requestedFile) {
        const wanted = decodeURIComponent(requestedFile);

        candidates = candidates.filter(
            file => file.name === wanted
        );
    }

    candidates.sort((a, b) => {
        const aMp3 = /\.mp3$/i.test(a.name) ? 0 : 1;
        const bMp3 = /\.mp3$/i.test(b.name) ? 0 : 1;
        return aMp3 - bMp3;
    });

    return candidates[0] || null;
}

async function findTrack(query) {
    const results = await searchAudio(query);

    for (const result of results.slice(0, 5)) {
        if (!result.identifier) continue;

        const metadata = await getItem(result.identifier);

        const license =
            metadata.metadata?.licenseurl ||
            result.licenseurl ||
            '';

        if (!validLicense(license)) continue;

        const file = chooseAudio(metadata);

        if (file) {
            return {
                id: result.identifier,
                metadata,
                file,
                license
            };
        }
    }

    return null;
}

async function resolveTrack(query) {
    const parsed = parseArchiveURL(query);

    if (parsed) {
        const metadata = await getItem(parsed.id);

        const license = metadata.metadata?.licenseurl || '';

        if (!validLicense(license)) {
            throw new Error('LICENSE_NOT_SUPPORTED');
        }

        const file = chooseAudio(metadata, parsed.file);

        if (!file) {
            throw new Error('AUDIO_FILE_NOT_FOUND');
        }

        return {
            id: parsed.id,
            metadata,
            file,
            license
        };
    }

    return findTrack(query);
}

async function downloadAudio(identifier, file) {
    const url =
        `${BASE}/download/${encodeURIComponent(identifier)}/` +
        encodeURIComponent(file.name);

    const response = await fetch(url, {
        headers: {
            'User-Agent': 'AHMED-MD/1.0'
        },
        signal: AbortSignal.timeout(60000)
    });

    if (!response.ok || !response.body) {
        throw new Error('AUDIO_DOWNLOAD_FAILED');
    }

    const declaredSize = Number(
        response.headers.get('content-length') || 0
    );

    if (declaredSize > MAX_SIZE) {
        throw new Error('FILE_TOO_LARGE');
    }

    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            total += value.length;

            if (total > MAX_SIZE) {
                await reader.cancel();
                throw new Error('FILE_TOO_LARGE');
            }

            chunks.push(Buffer.from(value));
        }
    } finally {
        reader.releaseLock();
    }

    if (!total) {
        throw new Error('EMPTY_AUDIO_FILE');
    }

    return Buffer.concat(chunks, total);
}

function formatTrack(track) {
    const meta = track.metadata.metadata || {};

    return (
        `${HEADER}\n\n` +
        `🎵 *ᴛɪᴛʟᴇ:* ${safeText(meta.title)}\n` +
        `👤 *ᴀʀᴛɪsᴛ:* ${safeText(meta.creator)}\n` +
        `📁 *ғᴏʀᴍᴀᴛ:* ${track.file.name.split('.').pop().toUpperCase()}\n` +
        `📦 *sɪᴢᴇ:* ${(Number(track.file.size) / 1048576).toFixed(2)} MB\n` +
        `📜 *ʟɪᴄᴇɴsᴇ:* ${track.license}\n\n` +
        `🔗 ${BASE}/details/${track.id}\n\n` +
        `${FOOTER}`
    );
}

function errorMessage(error) {
    const messages = {
        LICENSE_NOT_SUPPORTED:
            'ᴛʜɪs ᴛʀᴀᴄᴋ ᴅᴏᴇs ɴᴏᴛ ʜᴀᴠᴇ ᴀ sᴜᴘᴘᴏʀᴛᴇᴅ ʟɪᴄᴇɴsᴇ.',
        AUDIO_FILE_NOT_FOUND:
            'ɴᴏ ᴍᴘ3 ᴏʀ ᴏɢɢ ғɪʟᴇ ғᴏᴜɴᴅ.',
        FILE_TOO_LARGE:
            'ᴀᴜᴅɪᴏ ғɪʟᴇ ᴇxᴄᴇᴇᴅs 15 MB.',
        AUDIO_DOWNLOAD_FAILED:
            'ᴀᴜᴅɪᴏ sᴏᴜʀᴄᴇ ᴄᴏᴜʟᴅ ɴᴏᴛ ʙᴇ ᴅᴏᴡɴʟᴏᴀᴅᴇᴅ.',
        EMPTY_AUDIO_FILE:
            'ᴛʜᴇ ᴀᴜᴅɪᴏ ғɪʟᴇ ɪs ᴇᴍᴘᴛʏ.'
    };

    if (error.name === 'TimeoutError') {
        return 'ʀᴇǫᴜᴇsᴛ ᴛɪᴍᴇᴅ ᴏᴜᴛ. ᴛʀʏ ᴀɢᴀɪɴ.';
    }

    return messages[error.message] ||
        'sᴏᴍᴇᴛʜɪɴɢ ᴡᴇɴᴛ ᴡʀᴏɴɢ. ᴛʀʏ ᴀɢᴀɪɴ.';
}

async function handleSong(conn, mek, from, q, reply, infoOnly) {
    try {
        if (!q) {
            return reply(
                `${HEADER}\n\n` +
                ` *ᴜsᴀɢᴇ*\n\n` +
                `.song song name\n` +
                `.song Archive.org URL\n` +
                `.songinfo song name\n\n` +
                `ᴏɴʟʏ ᴘᴜʙʟɪᴄ ᴅᴏᴍᴀɪɴ / ᴄʀᴇᴀᴛɪᴠᴇ ᴄᴏᴍᴍᴏɴs ᴀᴜᴅɪᴏ.\n\n` +
                `${FOOTER}`
            );
        }

        await reply(
            `${HEADER}\n\n` +
            `⏳ *ᴀᴜᴅɪᴏ sᴇᴀʀᴄʜɪɴɢ...*\n\n` +
            `${FOOTER}`
        );

        const track = await resolveTrack(q.trim());

        if (!track) {
            return reply(
                `${HEADER}\n\n` +
                `❌ *ɴᴏ ʟɪᴄᴇɴsᴇᴅ ᴀᴜᴅɪᴏ ғᴏᴜɴᴅ*\n\n` +
                `ᴛʀʏ ᴀɴᴏᴛʜᴇʀ sᴏɴɢ ɴᴀᴍᴇ.\n\n` +
                `${FOOTER}`
            );
        }

        if (infoOnly) {
            return reply(formatTrack(track));
        }

        const audio = await downloadAudio(
            track.id,
            track.file
        );

        const ext = /\.ogg$/i.test(track.file.name)
            ? 'ogg'
            : 'mp3';

        await conn.sendMessage(from, {
            audio,
            mimetype: ext === 'ogg'
                ? 'audio/ogg'
                : 'audio/mpeg',
            fileName: `AHMED-MD-${track.id}.${ext}`,
            ptt: false
        }, {
            quoted: mek
        });

        return reply(
            `${HEADER}\n\n` +
            `✅ *ᴀᴜᴅɪᴏ sᴇɴᴛ sᴜᴄᴄᴇssғᴜʟʟʏ*\n\n` +
            `🎵 ${safeText(track.metadata.metadata?.title)}\n` +
            `📦 ${(audio.length / 1048576).toFixed(2)} MB\n\n` +
            `${FOOTER}`
        );

    } catch (error) {
        console.error('[SONG]', error);

        return reply(
            `${HEADER}\n\n` +
            `❌ *ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ*\n\n` +
            `${errorMessage(error)}\n\n` +
            `${FOOTER}`
        );
    }
}

cmd({
    pattern: 'song',
    alias: ['play', 'music','alexa'],
    desc: 'Search and download licensed audio',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleSong(conn, mek, from, q, reply, false);
});

cmd({
    pattern: 'songinfo',
    desc: 'Search licensed audio information',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleSong(conn, mek, from, q, reply, true);
});

cmd({
    pattern: 'songhelp',
    desc: 'Show audio downloader commands',
    category: 'download'
}, async (conn, mek, m, { reply }) => {
    await reply(
        `${HEADER}\n\n` +
        `🎵 *ᴀᴜᴅɪᴏ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ*\n\n` +
        `┃ .song song name\n` +
        `┃ .song Archive.org URL\n` +
        `┃ .songinfo song name\n` +
        `┃ .songhelp\n\n` +
        `💎 ᴘᴜʙʟɪᴄ ᴅᴏᴍᴀɪɴ / ᴄᴄ ᴀᴜᴅɪᴏ ᴏɴʟʏ.\n\n` +
        `${FOOTER}`
    );
});

console.log('[AHMED-MD] SONG PLUGIN LOADED');
