
const { cmd } = require('../command');
const yts = require('yt-search');

const API_BASE = 'https://3-25-100-233.sslip.io';

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';
const HEADER = '╭━━〔 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮';
const LINE = '╰━━━━━━━━━━━━━━━━━━╯';

function box(lines = []) {
    return `${HEADER}\n┃\n${lines.map(x => `┃ ${x}`).join('\n')}\n${LINE}\n\n${FOOTER}`;
}

function getApiKey() {
    const key = process.env.ZEFRON_API_KEY;
    if (!key) throw new Error('API_KEY_MISSING');
    return key;
}

function extractYouTubeId(input) {
    const value = input.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();

        if (
            host === 'youtu.be' ||
            host === 'www.youtu.be'
        ) {
            const id = url.pathname.split('/').filter(Boolean)[0];
            return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
        }

        if (
            host === 'youtube.com' ||
            host === 'www.youtube.com' ||
            host === 'm.youtube.com' ||
            host === 'youtube-nocookie.com' ||
            host === 'www.youtube-nocookie.com'
        ) {
            let id = url.searchParams.get('v');

            if (!id) {
                const parts = url.pathname.split('/').filter(Boolean);
                if (['shorts', 'embed', 'live'].includes(parts[0])) {
                    id = parts[1];
                }
            }

            return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
        }
    } catch {}

    return null;
}

async function searchYouTube(query) {
    const result = await yts(query);
    const videos = result.videos || [];

    if (!videos.length) {
        throw new Error('NO_RESULTS');
    }

    return videos[0];
}

async function downloadMedia(videoId, type) {
    const apiKey = getApiKey();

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
            headers: {
                'X-API-Key': apiKey
            },
            signal: AbortSignal.timeout(120000)
        }
    );

    if (!response.ok) {
        let error = `HTTP_${response.status}`;

        try {
            const data = await response.json();
            error = data.error || data.message || error;
        } catch {}

        throw new Error(error);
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

function getErrorMessage(error) {
    const errors = {
        API_KEY_MISSING: 'ᴀᴘɪ ᴋᴇʏ ᴍɪssɪɴɢ ʜᴀɪ. ʜᴇʀᴏᴋᴜ ᴄᴏɴғɪɢ ᴠᴀʀs ᴄʜᴇᴄᴋ ᴋᴀʀᴏ.',
        NO_RESULTS: 'ɴᴏ sᴇᴀʀᴄʜ ʀᴇsᴜʟᴛs ғᴏᴜɴᴅ.',
        EMPTY_FILE: 'ᴀᴘɪ ɴᴇ ᴇᴍᴘᴛʏ ғɪʟᴇ ʀᴇᴛᴜʀɴ ᴋɪ.',
        invalid_api_key: 'ᴀᴘɪ ᴋᴇʏ ɪɴᴠᴀʟɪᴅ ʜᴀɪ.',
        api_key_expired: 'ᴀᴘɪ ᴋᴇʏ ᴇxᴘɪʀᴇ ʜᴏ ɢᴀʏɪ.',
        api_key_blocked: 'ᴀᴘɪ ᴋᴇʏ ʙʟᴏᴄᴋ ʜᴀɪ.',
        ip_blocked: 'sᴇʀᴠᴇʀ ɪᴘ ʙʟᴏᴄᴋ ʜᴀɪ.',
        daily_limit_reached: 'ᴅᴀɪʟʏ ᴀᴘɪ ʟɪᴍɪᴛ ᴄᴏᴍᴘʟᴇᴛᴇ ʜᴏ ɢᴀʏɪ.',
        rate_limited: 'ᴀᴘɪ ʙᴜsʏ ʜᴀɪ. ᴛʜᴏʀɪ ᴅᴀɪʀ ʙᴀᴀᴅ ᴛʀʏ ᴋᴀʀᴏ.',
        media_unavailable: 'ᴍᴇᴅɪᴀ ᴀᴠᴀɪʟᴀʙʟᴇ ɴᴀʜɪ ʜᴀɪ.'
    };

    return errors[error.message] ||
        `ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ: ${error.message}`;
}

async function handleDownload(conn, mek, from, q, type, reply) {
    try {
        if (!q || !q.trim()) {
            return reply(box([
                '❌ ᴘʟᴇᴀsᴇ ᴘʀᴏᴠɪᴅᴇ ᴀ sᴏɴɢ ᴏʀ ᴠɪᴅᴇᴏ ɴᴀᴍᴇ.',
                '',
                `ᴇxᴀᴍᴘʟᴇ: .${type === 'audio' ? 'song' : 'video'} ʙᴇʟɪᴇᴠᴇʀ`
            ]));
        }

        await reply(box([
            `🔎 sᴇᴀʀᴄʜɪɴɢ ${type === 'audio' ? 'sᴏɴɢ' : 'ᴠɪᴅᴇᴏ'}...`,
            '⏳ ᴘʟᴇᴀsᴇ ᴡᴀɪᴛ.'
        ]));

        let videoId = extractYouTubeId(q);
        let title = q.trim();
        let thumbnail = '';

        if (!videoId) {
            const result = await searchYouTube(q.trim());
            videoId = result.videoId;
            title = result.title;
            thumbnail = result.thumbnail || '';
        }

        if (!videoId) {
            throw new Error('NO_RESULTS');
        }

        const media = await downloadMedia(videoId, type);

        const caption = box([
            '✅ ᴅᴏᴡɴʟᴏᴀᴅ ᴄᴏᴍᴘʟᴇᴛᴇ',
            '',
            `🎵 ᴛɪᴛʟᴇ: ${title}`,
            `📁 ᴛʏᴘᴇ: ${type.toUpperCase()}`,
            `🔗 ɪᴅ: ${videoId}`
        ]);

        if (type === 'audio') {
            await conn.sendMessage(
                from,
                {
                    audio: media.buffer,
                    mimetype: 'audio/mpeg',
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
                    mimetype: media.contentType.startsWith('video/')
                        ? media.contentType.split(';')[0]
                        : 'video/mp4',
                    fileName: 'AHMED-MD-Video.mp4',
                    caption
                },
                { quoted: mek }
            );
        }

    } catch (error) {
        console.error('[AHMED-MD DOWNLOADER]', error);

        await reply(box([
            '❌ ᴅᴏᴡɴʟᴏᴀᴅ ғᴀɪʟᴇᴅ.',
            '',
            getErrorMessage(error)
        ]));
    }
}

// SONG / PLAY
cmd({
    pattern: 'song',
    alias: ['play','music'],
    desc: 'Search and download audio',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleDownload(conn, mek, from, q, 'audio', reply);
});

// VIDEO
cmd({
    pattern: 'video',
    alias: ['ytv'],
    desc: 'Search and download video',
    category: 'download'
}, async (conn, mek, m, { from, q, reply }) => {
    await handleDownload(conn, mek, from, q, 'video', reply);
});

// API USAGE
cmd({
    pattern: 'usage',
    desc: 'Check API usage',
    category: 'download'
}, async (conn, mek, m, { reply }) => {
    try {
        const apiKey = getApiKey();

        const response = await fetch(`${API_BASE}/usage`, {
            headers: {
                'X-API-Key': apiKey
            },
            signal: AbortSignal.timeout(20000)
        });

        if (!response.ok) {
            throw new Error(`USAGE_HTTP_${response.status}`);
        }

        const data = await response.json();

        await reply(box([
            '📊 ᴀᴘɪ ᴜsᴀɢᴇ',
            '',
            JSON.stringify(data).slice(0, 1000)
        ]));

    } catch (error) {
        console.error('[AHMED-MD USAGE]', error);
        await reply(box([
            '❌ ᴜsᴀɢᴇ ᴄʜᴇᴄᴋ ғᴀɪʟᴇᴅ.',
            getErrorMessage(error)
        ]));
    }
});
