
const { cmd } = require('../command');
const yts = require('yt-search');

// ============================================
// AHMED-MD | ROYAL DIAMOND DOWNLOADER
// ============================================

const CONFIG = {
    API_URL: 'https://3-25-100-233.sslip.io',

    // Paste your NEW API key between these quotes
    API_KEY: 'PASTE_YOUR_NEW_API_KEY_HERE',

    FOOTER: '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ',

    TIMEOUT: 120000
};

const HEADER = '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮';
const BOTTOM = '╰━━━━━━━━━━━━━━━━━━╯';

function panel(lines = []) {
    return [
        HEADER,
        '┃',
        ...lines.map(x => `┃ ${x}`),
        BOTTOM,
        '',
        CONFIG.FOOTER
    ].join('\n');
}

// ============================================
// API KEY
// ============================================

function apiKey() {
    const key = String(CONFIG.API_KEY || '').trim();

    if (
        !key ||
        key === 'PASTE_YOUR_NEW_API_KEY_HERE'
    ) {
        throw new Error('API_KEY_MISSING');
    }

    return key;
}

// ============================================
// YOUTUBE ID
// ============================================

function getVideoId(input) {
    const value = input.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
        return value;
    }

    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();

        let id = '';

        if (host === 'youtu.be' || host === 'www.youtu.be') {
            id = url.pathname.split('/').filter(Boolean)[0] || '';
        } else if ([
            'youtube.com',
            'www.youtube.com',
            'm.youtube.com',
            'youtube-nocookie.com',
            'www.youtube-nocookie.com'
        ].includes(host)) {
            id = url.searchParams.get('v') || '';

            if (!id) {
                const parts = url.pathname.split('/').filter(Boolean);

                if (['shorts', 'embed', 'live'].includes(parts[0])) {
                    id = parts[1] || '';
                }
            }
        }

        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    } catch {
        return null;
    }
}

// ============================================
// YOUTUBE SEARCH
// ============================================

async function searchYouTube(query) {
    const result = await yts(query);
    const videos = result.videos || [];

    if (!videos.length) {
        throw new Error('NO_RESULTS');
    }

    return videos[0];
}

// ============================================
// API ERROR HANDLER
// ============================================

async function apiError(response) {
    const body = await response.text();

    try {
        const json = JSON.parse(body);
        return json.error || json.message || `HTTP_${response.status}`;
    } catch {
        return body.slice(0, 200) || `HTTP_${response.status}`;
    }
}

// ============================================
// DOWNLOAD ENGINE
// ============================================

async function download(videoId, type) {
    const key = apiKey();

    const params = new URLSearchParams({
        url: videoId,
        type,
        filename: type === 'audio'
            ? 'AHMED-MD-Song'
            : 'AHMED-MD-Video'
    });

    const response = await fetch(
        `${CONFIG.API_URL}/download?${params.toString()}`,
        {
            method: 'GET',
            headers: {
                'X-API-Key': key
            },
            signal: AbortSignal.timeout(CONFIG.TIMEOUT)
        }
    );

    if (!response.ok) {
        throw new Error(await apiError(response));
    }

    const mime = (
        response.headers.get('content-type') || ''
    ).toLowerCase();

    if (
        mime.includes('application/json') ||
        mime.includes('text/html')
    ) {
        throw new Error(await apiError(response));
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (!buffer.length) {
        throw new Error('EMPTY_FILE');
    }

    return { buffer, mime };
}

// ============================================
// FRIENDLY ERROR MESSAGES
// ============================================

function friendlyError(error) {
    const messages = {
        API_KEY_MISSING:
            'ᴀᴘɪ ᴋᴇʏ ᴘʟᴜɢɪɴ ᴍᴇɪɴ ᴀᴅᴅ ɴᴀʜɪ ᴋɪ.',

        NO_RESULTS:
            'ɴᴏ ʀᴇsᴜʟᴛs ғᴏᴜɴᴅ.',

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
            'ᴀᴘɪ ʙᴜsʏ ʜᴀɪ. ʙᴀᴀᴅ ᴍᴇɪɴ ᴛʀʏ ᴋᴀʀᴏ.',

        media_unavailable:
            'ᴍᴇᴅɪᴀ ᴀᴠᴀɪʟᴀʙʟᴇ ɴᴀʜɪ.'
    };

    return messages[error.message] ||
        `ᴇʀʀᴏʀ: ${String(error.message).slice(0, 180)}`;
}

// ============================================
// MAIN DOWNLOAD HANDLER
// ============================================

async function processDownload(conn, mek, from, query, type, reply) {
    try {
        if (!query || !query.trim()) {
            return reply(panel([
                '❌ ᴇɴᴛᴇʀ ᴀ sᴏɴɢ ᴏʀ ᴠɪᴅᴇᴏ ɴᴀᴍᴇ.',
                '',
                type === 'audio'
                    ? 'ᴜsᴀɢᴇ: .song ʙᴇʟɪᴇᴠᴇʀ'
                    : 'ᴜsᴀɢᴇ: .video ᴠɪᴅᴇᴏ ɴᴀᴍᴇ'
            ]));
        }

        apiKey();

        await reply(panel([
            `🔎 sᴇᴀʀᴄʜɪɴɢ ${type === 'audio' ? 'sᴏɴɢ' : 'ᴠɪᴅᴇᴏ'}...`,
            '⏳ ᴘʟᴇᴀsᴇ ᴡᴀɪᴛ.'
        ]));

        let videoId = getVideoId(query);
        let title = query.trim();

        if (!videoId) {
            const result = await searchYouTube(query.trim());

            videoId = result.videoId;
            title = result.title;
        }

        if (!videoId) {
            throw new Error('NO_RESULTS');
        }

        const media = await download(videoId, type);

        const caption = panel([
            '✅ ᴅᴏᴡɴʟᴏᴀᴅ ᴄᴏᴍᴘʟᴇᴛᴇ',
            '',
            `🎵 ᴛɪᴛʟᴇ: ${title}`,
            `📁 ᴛʏᴘᴇ: ${type.toUpperCase()}`
        ]);

        if (type === 'audio') {
            await conn.sendMessage(
                from,
                {
                    audio: media.buffer,
                    mimetype: media.mime.startsWith('audio/')
                        ? media.mime.split(';')[0]
                        : 'audio/mpeg',
                    fileName: 'AHMED-MD-Song.mp3',
                    ptt: false
                },
                { quoted: mek }
            );

            await reply(caption);
        } else {
            await conn.sendMessage(
                from,
                {
                    video: media.buffer,
                    mimetype: media.mime.startsWith('video/')
                        ? media.mime.split(';')[0]
                        : 'video/mp4',
                    fileName: 'AHMED-MD-Video.mp4',
                    caption
                },
                { quoted: mek }
            );
        }

    } catch (error) {
        console.error('[AHMED-MD DOWNLOAD]', error);

        await reply(panel([
            '❌ ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ.',
            '',
            friendlyError(error)
        ]));
    }
}

// ============================================
// SONG COMMAND
// ============================================

cmd({
    pattern: 'song',
    alias: ['play'],
    desc: 'Search and download authorized audio',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await processDownload(conn, mek, from, q, 'audio', reply);
});

// ============================================
// VIDEO COMMAND
// ============================================

cmd({
    pattern: 'video',
    alias: ['ytv'],
    desc: 'Search and download authorized video',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await processDownload(conn, mek, from, q, 'video', reply);
});

// ============================================
// API USAGE
// ============================================

cmd({
    pattern: 'usage',
    desc: 'Check downloader API usage',
    category: 'download'
}, async (conn, mek, m, { reply }) => {
    try {
        const response = await fetch(`${CONFIG.API_URL}/usage`, {
            headers: {
                'X-API-Key': apiKey()
            },
            signal: AbortSignal.timeout(20000)
        });

        if (!response.ok) {
            throw new Error(await apiError(response));
        }

        const data = await response.json();

        await reply(panel([
            '📊 ᴀᴘɪ ᴜsᴀɢᴇ',
            '',
            JSON.stringify(data).slice(0, 1000)
        ]));

    } catch (error) {
        console.error('[AHMED-MD USAGE]', error);

        await reply(panel([
            '❌ ᴜsᴀɢᴇ ᴄʜᴇᴄᴋ ғᴀɪʟᴇᴅ.',
            '',
            friendlyError(error)
        ]));
    }
});
