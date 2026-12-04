
const { cmd } = require('../command');
const yts = require('yt-search');

// ==========================================
// AHMED-MD DOWNLOADER CONFIGURATION
// ==========================================

const API_BASE = 'https://3-25-100-233.sslip.io';

// APNI NAYI API KEY YAHAN PASTE KARO
const API_KEY = 'PASTE_YOUR_NEW_API_KEY_HERE';

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';
const HEADER = '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮';
const LINE = '╰━━━━━━━━━━━━━━━━━━╯';

// ==========================================
// MESSAGE DESIGN
// ==========================================

function royal(lines = []) {
    return `${HEADER}
┃
${lines.map(line => `┃ ${line}`).join('\n')}
${LINE}

${FOOTER}`;
}

// ==========================================
// API KEY
// ==========================================

function getApiKey() {
    if (
        !API_KEY ||
        API_KEY === 'PASTE_YOUR_NEW_API_KEY_HERE'
    ) {
        throw new Error('API_KEY_MISSING');
    }

    return API_KEY;
}

// ==========================================
// YOUTUBE URL / ID VALIDATION
// ==========================================

function getYouTubeId(input) {
    const value = input.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
        return value;
    }

    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();

        if (
            host === 'youtu.be' ||
            host === 'www.youtu.be'
        ) {
            const id = url.pathname.split('/').filter(Boolean)[0];
            return /^[a-zA-Z0-9_-]{11}$/.test(id || '')
                ? id
                : null;
        }

        const validHosts = [
            'youtube.com',
            'www.youtube.com',
            'm.youtube.com',
            'youtube-nocookie.com',
            'www.youtube-nocookie.com'
        ];

        if (!validHosts.includes(host)) return null;

        let id = url.searchParams.get('v');

        if (!id) {
            const parts = url.pathname.split('/').filter(Boolean);

            if (['shorts', 'embed', 'live'].includes(parts[0])) {
                id = parts[1];
            }
        }

        return /^[a-zA-Z0-9_-]{11}$/.test(id || '')
            ? id
            : null;

    } catch {
        return null;
    }
}

// ==========================================
// YOUTUBE SEARCH
// ==========================================

async function searchYouTube(query) {
    const result = await yts(query);
    const videos = result.videos || [];

    if (!videos.length) {
        throw new Error('NO_RESULTS');
    }

    return videos[0];
}

// ==========================================
// DOWNLOAD FROM API
// ==========================================

async function downloadMedia(videoId, type) {
    const key = getApiKey();

    const params = new URLSearchParams({
        url: videoId,
        type,
        filename: type === 'audio'
            ? 'AHMED-MD-Song'
            : 'AHMED-MD-Video'
    });

    const response = await fetch(
        `${API_BASE}/download?${params.toString()}`,
        {
            method: 'GET',
            headers: {
                'X-API-Key': key
            },
            signal: AbortSignal.timeout(120000)
        }
    );

    if (!response.ok) {
        let message = `HTTP_${response.status}`;

        try {
            const data = await response.json();
            message = data.error || data.message || message;
        } catch {}

        throw new Error(message);
    }

    const contentType = (
        response.headers.get('content-type') || ''
    ).toLowerCase();

    if (
        contentType.includes('application/json') ||
        contentType.includes('text/html')
    ) {
        let message = 'MEDIA_UNAVAILABLE';

        try {
            const data = await response.json();
            message = data.error || data.message || message;
        } catch {}

        throw new Error(message);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (!buffer.length) {
        throw new Error('EMPTY_FILE');
    }

    return {
        buffer,
        contentType
    };
}

// ==========================================
// ERROR HANDLER
// ==========================================

function errorText(error) {
    const errors = {
        API_KEY_MISSING:
            'ᴀᴘɪ ᴋᴇʏ ᴍɪssɪɴɢ. ᴘʟᴜɢɪɴ ᴍᴇɪɴ ᴀᴘɪ ᴋᴇʏ ᴀᴅᴅ ᴋᴀʀᴏ.',

        NO_RESULTS:
            'ɴᴏ ʀᴇsᴜʟᴛs ғᴏᴜɴᴅ. ᴀɴᴏᴛʜᴇʀ ɴᴀᴍᴇ ᴛʀʏ ᴋᴀʀᴏ.',

        EMPTY_FILE:
            'ᴀᴘɪ ɴᴇ ᴇᴍᴘᴛʏ ғɪʟᴇ ʀᴇᴛᴜʀɴ ᴋɪ.',

        invalid_api_key:
            'ᴀᴘɪ ᴋᴇʏ ɪɴᴠᴀʟɪᴅ ʜᴀɪ.',

        api_key_expired:
            'ᴀᴘɪ ᴋᴇʏ ᴇxᴘɪʀᴇ ʜᴏ ɢᴀʏɪ.',

        api_key_blocked:
            'ᴀᴘɪ ᴋᴇʏ ʙʟᴏᴄᴋ ʜᴀɪ.',

        ip_blocked:
            'sᴇʀᴠᴇʀ ɪᴘ ʙʟᴏᴄᴋ ʜᴀɪ.',

        daily_limit_reached:
            'ᴅᴀɪʟʏ ᴀᴘɪ ʟɪᴍɪᴛ ᴄᴏᴍᴘʟᴇᴛᴇ ʜᴏ ɢᴀʏɪ.',

        rate_limited:
            'ᴀᴘɪ ʙᴜsʏ ʜᴀɪ. ᴛʜᴏʀɪ ᴅᴀɪʀ ʙᴀᴀᴅ ᴛʀʏ ᴋᴀʀᴏ.',

        media_unavailable:
            'ᴍᴇᴅɪᴀ ᴀᴠᴀɪʟᴀʙʟᴇ ɴᴀʜɪ ʜᴀɪ.'
    };

    return errors[error.message] ||
        `ᴇʀʀᴏʀ: ${String(error.message).slice(0, 250)}`;
}

// ==========================================
// MAIN DOWNLOAD FUNCTION
// ==========================================

async function handleDownload(
    conn,
    mek,
    from,
    query,
    type,
    reply
) {
    try {
        if (!query || !query.trim()) {
            return reply(royal([
                '❌ ᴘʟᴇᴀsᴇ ᴇɴᴛᴇʀ sᴏɴɢ ᴏʀ ᴠɪᴅᴇᴏ ɴᴀᴍᴇ.',
                '',
                `ᴇxᴀᴍᴘʟᴇ: .${type === 'audio' ? 'song' : 'video'} ʙᴇʟɪᴇᴠᴇʀ`
            ]));
        }

        await reply(royal([
            `🔎 sᴇᴀʀᴄʜɪɴɢ ${type === 'audio' ? 'sᴏɴɢ' : 'ᴠɪᴅᴇᴏ'}...`,
            '⏳ ᴘʟᴇᴀsᴇ ᴡᴀɪᴛ.'
        ]));

        let videoId = getYouTubeId(query);
        let title = query.trim();

        // Search by name if input is not a YouTube ID/URL
        if (!videoId) {
            const result = await searchYouTube(query.trim());

            videoId = result.videoId;
            title = result.title;
        }

        if (!videoId) {
            throw new Error('NO_RESULTS');
        }

        // Download media
        const media = await downloadMedia(videoId, type);

        const caption = royal([
            '✅ ᴅᴏᴡɴʟᴏᴀᴅ ᴄᴏᴍᴘʟᴇᴛᴇ',
            '',
            `🎵 ᴛɪᴛʟᴇ: ${title}`,
            `📁 ᴛʏᴘᴇ: ${type.toUpperCase()}`
        ]);

        // Send audio
        if (type === 'audio') {
            const mime = media.contentType.startsWith('audio/')
                ? media.contentType.split(';')[0]
                : 'audio/mpeg';

            await conn.sendMessage(
                from,
                {
                    audio: media.buffer,
                    mimetype: mime,
                    fileName: 'AHMED-MD-Song.mp3',
                    ptt: false
                },
                { quoted: mek }
            );

            await reply(caption);

        } else {
            // Send video
            const mime = media.contentType.startsWith('video/')
                ? media.contentType.split(';')[0]
                : 'video/mp4';

            await conn.sendMessage(
                from,
                {
                    video: media.buffer,
                    mimetype: mime,
                    fileName: 'AHMED-MD-Video.mp4',
                    caption
                },
                { quoted: mek }
            );
        }

    } catch (error) {
        console.error('[AHMED-MD DOWNLOADER]', error);

        await reply(royal([
            '❌ ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ.',
            '',
            errorText(error)
        ]));
    }
}

// ==========================================
// SONG COMMAND
// ==========================================

cmd({
    pattern: 'song',
    alias: ['play'],
    desc: 'Search and download audio',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleDownload(
        conn,
        mek,
        from,
        q,
        'audio',
        reply
    );
});

// ==========================================
// VIDEO COMMAND
// ==========================================

cmd({
    pattern: 'video',
    alias: ['ytv'],
    desc: 'Search and download video',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleDownload(
        conn,
        mek,
        from,
        q,
        'video',
        reply
    );
});

// ==========================================
// API USAGE COMMAND
// ==========================================

cmd({
    pattern: 'usage',
    desc: 'Check downloader API usage',
    category: 'download'
}, async (conn, mek, m, { reply }) => {
    try {
        const key = getApiKey();

        const response = await fetch(`${API_BASE}/usage`, {
            headers: {
                'X-API-Key': key
            },
            signal: AbortSignal.timeout(20000)
        });

        if (!response.ok) {
            throw new Error(`HTTP_${response.status}`);
        }

        const data = await response.json();

        await reply(royal([
            '📊 ᴀᴘɪ ᴜsᴀɢᴇ',
            '',
            JSON.stringify(data).slice(0, 1000)
        ]));

    } catch (error) {
        console.error('[AHMED-MD USAGE]', error);

        await reply(royal([
            '❌ ᴜsᴀɢᴇ ᴄʜᴇᴄᴋ ғᴀɪʟᴇᴅ.',
            '',
            errorText(error)
        ]));
    }
});
