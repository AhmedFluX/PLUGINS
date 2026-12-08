
const { cmd } = require('../command');
const axios = require('axios');
const yts = require('yt-search');

const FOOTER = '© 𝐏oᴡᴇʀᴇᴅ 𝐁ʏ 𝐀нᴍᴇᴅ';

const FRAME = (text) => `
╭━━〔 🎵 𝐀𝐇𝐌𝐄𝐃-𝐌𝐃 〕━━╮
${text}
╰━━━━━━━━━━━━━━━━━━╯
${FOOTER}
`;

function getDownloadUrl(result) {
    if (!result) return '';
    if (typeof result === 'string') return result;

    return result.downloadUrl ||
        result.download_url ||
        result.download ||
        result.dl_url ||
        result.dl ||
        result.url ||
        result.link ||U
        result.audio || '';
}

function getThumb(result) {
    if (!result || typeof result !== 'object') return '';
    return result.thumbnail || result.thumb || result.image || '';
}

function getTitle(result) {
    if (!result || typeof result !== 'object') return '';
    return result.title || '';
}

function getVideoId(url) {
    const match = String(url).match(
        /(?:youtu\.be\/|v=|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : '';
}

async function getJson(url) {
    const response = await axios.get(url, {
        timeout: 25000,
        headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    return response.data;
}

async function playHandler(message, match) {
    const input = Array.isArray(match)
    ? match.join(' ').trim()
    : String(match || '').trim();
    if (!input) {
        return message.send(FRAME(
            '│ 🎧 𝐌ᴜsɪᴄ 𝐃oᴡɴʟoᴀᴅᴇʀ\n' +
            '│\n' +
            '│ ✧ .play believer\n' +
            '│ ✧ .gan song name\n' +
            '╰━━━━━━━━━━━━━━━━━━╯'
        ));
    }

    await message.send(FRAME(
        '│ 🔍 𝐒ᴇᴀʀᴄʜɪɴɢ 𝐌ᴜsɪᴄ...\n' +
        '│ 🎵 ' + input
    ));

    let candidates = [];

    if (/^https?:\/\//i.test(input)) {
        candidates.push({
            url: input,
            title: input,
            thumb: ''
        });
    } else {
        try {
            const search = await yts(input);
            const videos = search.videos || [];

            if (!videos.length) {
                return message.send(FRAME('│ ❌ 𝐍o 𝐒oɴɢ 𝐅oᴜɴᴅ'));
            }

            const video = videos[0];

            candidates.push({
                url: video.url,
                title: video.title || input,
                thumb: video.thumbnail || ''
            });
        } catch (error) {
            return message.send(FRAME(
                '│ ❌ 𝐒ᴇᴀʀᴄʜ 𝐅ᴀɪʟᴇᴅ\n' +
                '│ 𝐏ʟᴇᴀsᴇ 𝐓ʀʏ 𝐀ɢᴀɪɴ'
            ));
        }
    }

    let finalAudioUrl = '';
    let finalThumb = '';
    let finalTitle = input;

    // Primary provider
    for (const candidate of candidates) {
        for (const format of ['128kbps', '320kbps']) {
            try {
                const apiUrl =
                    'https://knightbotapi.stream/api/download/ytaudio' +
                    '?apikey=knight&format=' + format +
                    '&url=' + encodeURIComponent(candidate.url);

                const data = await getJson(apiUrl);

                if (!data || !data.success) continue;

                const result = data.result;
                const audioUrl = getDownloadUrl(result);

                if (!audioUrl) continue;

                finalAudioUrl = audioUrl;
                finalThumb = getThumb(result) || candidate.thumb;
                finalTitle = getTitle(result) || candidate.title;
                break;
            } catch (error) {
                console.log('AHMED PRIMARY API:', error.message);
            }
        }

        if (finalAudioUrl) break;
    }

    // Backup providers
    if (!finalAudioUrl && !/^https?:\/\//i.test(input)) {
        const backups = [
            'https://api.sayan-nexuswork.workers.dev/audio?query=',
            'https://api.sayan-nexuswork.workers.dev/song?query=',
            'https://api.sayan-nexuswork.workers.dev/ytmp3?query='
        ];

        for (const endpoint of backups) {
            try {
                const data = await getJson(
                    endpoint + encodeURIComponent(input)
                );

                const result = data.result || data;
                const audioUrl = getDownloadUrl(result);

                if (!audioUrl) continue;

                finalAudioUrl = audioUrl;
                finalThumb = getThumb(result) ||
                    candidates[0].thumb;
                finalTitle = getTitle(result) ||
                    candidates[0].title;

                break;
            } catch (error) {
                console.log('AHMED BACKUP API:', error.message);
            }
        }
    }

    if (!finalAudioUrl) {
        return message.send(FRAME(
            '│ ❌ 𝐃oᴡɴʟoᴀᴅ 𝐅ᴀɪʟᴇᴅ\n' +
            '│ 𝐀ᴘɪ 𝐈s 𝐍oᴛ 𝐑ᴇsᴘoɴᴅɪɴɢ'
        ));
    }

    try {
        if (!finalThumb && candidates.length) {
            const id = getVideoId(candidates[0].url);

            if (id) {
                finalThumb =
                    'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
            }
        }

        const caption = FRAME(
            '│ 🎶 𝐓ɪᴛʟᴇ: ' + finalTitle + '\n' +
            '│ 🎧 𝐒ᴛᴀᴛᴜs: 𝐃oɴᴇ'
        );

        // Audio from an authorized source or media URL
        await message.sendFromUrl(
            finalAudioUrl,
            {
                caption,
                mimetype: 'audio/mpeg',
                fileName: 'AHMED-MD-Audio.mp3'
            },
            'audio'
        );

    } catch (error) {
        console.log('AHMED AUDIO SEND:', error);

        return message.send(FRAME(
            '│ ❌ 𝐀ᴜᴅɪo 𝐒ᴇɴᴅ 𝐅ᴀɪʟᴇᴅ\n' +
            '│ ' + error.message
        ));
    }
}

cmd({
    pattern: 'play',
    alias: ['song', 'music', 'alexa'],
    desc: 'Search and send audio',
    category: 'download',
    react: '🎵',
    filename: __filename
}, playHandler);
