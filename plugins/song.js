
const { cmd } = require('../command');

const BASE = 'https://archive.org';
const MAX_SIZE = 15 * 1024 * 1024;
const TIMEOUT = 25000;

// Only licences that permit redistribution/remixing.
function isAllowedLicense(url = '') {
    try {
        const parsed = new URL(url);
        if (parsed.hostname !== 'creativecommons.org') return false;

        const path = parsed.pathname.toLowerCase().replace(/\/+$/, '');

        return /^\/licenses\/(by|by-sa)\/(1\.0|2\.0|2\.5|3\.0|4\.0)$/.test(path) ||
               /^\/publicdomain\/(zero|mark)\/1\.0$/.test(path);
    } catch {
        return false;
    }
}

async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);

    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'AHMED-MD-SongPlugin/1.0' }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function cleanText(value = '') {
    return String(value)
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .replace(/[<>]/g, '')
        .trim();
}

function getIdentifier(input) {
    try {
        const url = new URL(input);
        if (!['archive.org', 'www.archive.org'].includes(url.hostname)) {
            return null;
        }

        const parts = url.pathname.split('/').filter(Boolean);

        if (parts[0] === 'details' || parts[0] === 'download') {
            return parts[1] || null;
        }

        return null;
    } catch {
        return null;
    }
}

async function searchArchive(term) {
    const safeTerm = term
        .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);

    if (!safeTerm) return [];

    const query = `mediatype:audio AND title:"${safeTerm.replace(/"/g, '')}"`;

    const params = new URLSearchParams({
        q: query,
        'fl[]': 'identifier',
        'fl[]': 'title',
        rows: '15',
        output: 'json'
    });

    const data = await getJSON(
        `${BASE}/advancedsearch.php?${params.toString()}`
    );

    return data?.response?.docs || [];
}

async function getTrack(identifier) {
    if (!/^[a-zA-Z0-9._-]+$/.test(identifier)) {
        throw new Error('Invalid Archive item ID.');
    }

    const data = await getJSON(`${BASE}/metadata/${encodeURIComponent(identifier)}`);

    if (!data || !data.metadata || !Array.isArray(data.files)) {
        throw new Error('Item metadata not found.');
    }

    const metadata = data.metadata;
    const license = metadata.licenseurl || '';

    if (!isAllowedLicense(license)) {
        throw new Error('This item does not have a supported redistribution licence.');
    }

    const audioFiles = data.files
        .filter(file => {
            const name = String(file.name || '').toLowerCase();
            const format = String(file.format || '').toLowerCase();

            if (!/\.(mp3|m4a|ogg|oga|flac)$/i.test(name)) return false;
            if (name.includes('_meta') || name.includes('spectrogram')) return false;
            if (file.source === 'metadata') return false;

            const size = Number(file.size || 0);
            return size > 0 && size <= MAX_SIZE;
        })
        .sort((a, b) => {
            const extA = String(a.name).toLowerCase().endsWith('.mp3') ? 0 : 1;
            const extB = String(b.name).toLowerCase().endsWith('.mp3') ? 0 : 1;
            return extA - extB;
        });

    if (!audioFiles.length) {
        throw new Error('No supported audio file under 15 MB was found.');
    }

    return {
        title: cleanText(metadata.title || identifier),
        creator: cleanText(metadata.creator || 'Unknown'),
        license,
        identifier,
        file: audioFiles[0]
    };
}

async function downloadTrack(identifier, filename) {
    const url = `${BASE}/download/${encodeURIComponent(identifier)}/${filename
        .split('/')
        .map(encodeURIComponent)
        .join('/')}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);

    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'AHMED-MD-SongPlugin/1.0' }
        });

        if (!response.ok) {
            throw new Error(`Audio download failed: HTTP ${response.status}`);
        }

        const declaredSize = Number(response.headers.get('content-length') || 0);

        if (declaredSize > MAX_SIZE) {
            throw new Error('Audio file is larger than 15 MB.');
        }

        const arrayBuffer = await response.arrayBuffer();

        if (!arrayBuffer.byteLength || arrayBuffer.byteLength > MAX_SIZE) {
            throw new Error('Invalid or oversized audio file.');
        }

        return Buffer.from(arrayBuffer);
    } finally {
        clearTimeout(timer);
    }
}

async function sendTrack(conn, from, track, reply) {
    const audio = await downloadTrack(track.identifier, track.file.name);

    const extension = track.file.name.split('.').pop().toLowerCase();

    const mimetype = {
        mp3: 'audio/mpeg',
        m4a: 'audio/mp4',
        ogg: 'audio/ogg',
        oga: 'audio/ogg',
        flac: 'audio/flac'
    }[extension] || 'application/octet-stream';

    await conn.sendMessage(from, {
        audio,
        mimetype,
        fileName: `${track.title}.${extension}`,
        contextInfo: {
            externalAdReply: {
                title: 'AHMED-MD AUDIO',
                body: track.title,
                mediaType: 2,
                sourceUrl: `${BASE}/details/${track.identifier}`
            }
        }
    }, { quoted: reply });
}

cmd({
    pattern: 'song',
    alias: ['play', 'music'],
    desc: 'Search and download licensed audio',
    category: 'download',
    react: '🎵'
}, async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) {
            return reply(
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ 🎵 ᴀᴜᴅɪᴏ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ
┃
┃ ᴜsᴀɢᴇ:
┃ .song song name
┃ .play song name
┃ .music archive link
┃
╰━━━━━━━━━━━━━━━━━━╯

© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
            );
        }

        const input = q.trim();

        await conn.sendMessage(from, {
            react: { text: '🔎', key: mek.key }
        }).catch(() => {});

        let track;

        const identifier = getIdentifier(input);

        if (identifier) {
            track = await getTrack(identifier);
        } else {
            const results = await searchArchive(input);

            if (!results.length) {
                return reply(
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ ❌ ɴᴏ ʀᴇsᴜʟᴛs ғᴏᴜɴᴅ
┃
┃ ᴛʀʏ ᴀɴᴏᴛʜᴇʀ ᴛɪᴛʟᴇ.
╰━━━━━━━━━━━━━━━━━━╯

© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
                );
            }

            let lastError = null;

            for (const result of results) {
                try {
                    track = await getTrack(result.identifier);
                    if (track) break;
                } catch (error) {
                    lastError = error;
                }
            }

            if (!track) {
                return reply(
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ ❌ ɴᴏ ᴇʟɪɢɪʙʟᴇ ᴀᴜᴅɪᴏ
┃
┃ ᴛʜᴇ sᴇᴀʀᴄʜ ʀᴇsᴜʟᴛs
┃ ᴅɪᴅ ɴᴏᴛ ᴘᴀss ᴛʜᴇ
┃ ʟɪᴄᴇɴᴄᴇ ᴏʀ ғɪʟᴇ ᴄʜᴇᴄᴋ.
┃
┃ ᴅᴇᴛᴀɪʟ: ${cleanText(lastError?.message || 'No supported audio')}
╰━━━━━━━━━━━━━━━━━━╯

© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
                );
            }
        }

        await conn.sendMessage(from, {
            react: { text: '⬇️', key: mek.key }
        }).catch(() => {});

        await sendTrack(conn, from, track, mek);

        await conn.sendMessage(from, {
            text:
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ ✅ ᴀᴜᴅɪᴏ sᴇɴᴛ
┃
┃ 🎵 ᴛɪᴛʟᴇ: ${track.title}
┃ 👤 ᴄʀᴇᴀᴛᴏʀ: ${track.creator}
┃ 📜 ʟɪᴄᴇɴᴄᴇ: ${track.license}
┃
┃ 🔗 ${BASE}/details/${track.identifier}
╰━━━━━━━━━━━━━━━━━━╯

© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
        }, { quoted: mek });

        await conn.sendMessage(from, {
            react: { text: '✅', key: mek.key }
        }).catch(() => {});

    } catch (error) {
        console.error('[SONG PLUGIN ERROR]', error);

        await conn.sendMessage(from, {
            text:
`╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
┃
┃ ❌ ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ
┃
┃ ᴇʀʀᴏʀ: ${cleanText(error.message || 'Unknown error')}
┃
┃ ᴛʀʏ ᴀɢᴀɪɴ ʟᴀᴛᴇʀ.
╰━━━━━━━━━━━━━━━━━━╯

© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ`
        }, { quoted: mek }).catch(() => {});
    }
});
4
