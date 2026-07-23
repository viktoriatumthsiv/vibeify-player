const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api').default || require('node-telegram-bot-api');

const TOKEN = '8919454247:AAEKADJjPsWgUc_tSf1DLicvrRUebIOmrP0';
const WEB_APP_URL = 'https://unbaked-shield-quintet.ngrok-free.dev'; 
const ADMIN_CHAT_ID = '5955581193';

const bot = new TelegramBot(TOKEN, { polling: true });
const app = express();

app.use(cors());
app.use(express.json());

let tracks = [];
let pendingTracks = {}; 

// Ендпоинт для отримання затверджених треків
app.get('/tracks', (req, res) => {
    res.json(tracks.filter(t => t.approved));
});

app.post('/tracks', (req, res) => {
    const { title, url, type } = req.body;
    const newTrack = { id: Date.now(), title, url, type, approved: true };
    tracks.push(newTrack);
    res.json({ success: true, track: newTrack });
});

// 👉 ДОДАНО МАРШРУТ ВИДАЛЕННЯ, ЯКОГО НЕ ВИСТАЧАЛО
app.delete('/tracks/:id', (req, res) => {
    const trackId = Number(req.params.id);
    tracks = tracks.filter(t => t.id !== trackId);
    res.json({ success: true });
});

// --- TELEGRAM BOT LOGIC ---

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    
    bot.sendMessage(chatId, "🎵 Ласкаво просимо у плеєр! Оберіть дію:", {
        reply_markup: {
            inline_keyboard: [
                [{ text: "🎧 Відкрити треки", web_app: { url: WEB_APP_URL } }],
                [{ text: "📤 Поділитись треком", callback_data: "share_track_menu" }]
            ]
        }
    });
});

bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;

    if (data === 'share_track_menu') {
        bot.sendMessage(chatId, "Оберіть спосіб додавання треку:", {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "📁 Очікую файл (.mp3)", callback_data: "mode_file" }],
                    [{ text: "📺 YouTube", callback_data: "mode_youtube" }],
                    [{ text: "🔗 Посилання на трек", callback_data: "mode_link" }]
                ]
            }
        });
    } else if (data === 'mode_file') {
        bot.sendMessage(chatId, "Будь ласка, надішліть аудіофайл (.mp3) у цей чат 🎵");
    } else if (data === 'mode_youtube' || data === 'mode_link') {
        bot.sendMessage(chatId, "Просто надішліть посилання сюди у чат, і я додам його на модерацію 🔗");
    } else if (data.startsWith('approve_')) {
        const trackId = parseInt(data.split('_')[1]);
        if (pendingTracks[trackId]) {
            const track = pendingTracks[trackId];
            track.approved = true;
            tracks.push(track);
            delete pendingTracks[trackId];

            bot.sendMessage(chatId, `✅ Трек "${track.title}" успішно підтверджено і додано на площадку!`);
            if (track.userId) {
                bot.sendMessage(track.userId, `🎉 Ваш трек "${track.title}" схвалено адміністратором!`);
            }
        }
    }
    bot.answerCallbackQuery(query.id);
});

bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const text = msg.text;

    if (text && text.startsWith('/')) return;

    if (msg.audio) {
        const title = msg.audio.title || msg.audio.file_name || "Аудіо трек";
        const fileId = msg.audio.file_id;

        bot.getFileLink(fileId).then((fileUrl) => {
            const trackId = Date.now();
            pendingTracks[trackId] = {
                id: trackId,
                title: title,
                url: fileUrl,
                type: 'audio',
                userId: userId,
                approved: false
            };

            bot.sendMessage(ADMIN_CHAT_ID, `📥 Новий трек (.mp3) на модерацію від @${msg.from.username || 'користувача'}:\nНазва: ${title}`, {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: "✅ Підтвердити", callback_data: `approve_${trackId}` }]
                    ]
                }
            });

            bot.sendMessage(chatId, "⏳ Ваш трек прийнято та відправлено на модерацію адміністратору!");
        }).catch(err => {
            console.error(err);
            bot.sendMessage(chatId, "Помилка при обробці файлу.");
        });
    } 
    else if (text && (text.startsWith('http://') || text.startsWith('https://'))) {
        const isYouTube = text.includes('youtube.com') || text.includes('youtu.be');
        const title = isYouTube ? "YouTube Трек" : "Прямий аудіо-трек";
        const trackUrl = text;

        const trackId = Date.now();
        pendingTracks[trackId] = {
            id: trackId,
            title: title,
            url: trackUrl,
            type: isYouTube ? 'youtube' : 'link',
            userId: userId,
            approved: false
        };

        bot.sendMessage(ADMIN_CHAT_ID, `📥 Нове посилання на модерацію від @${msg.from.username || 'користувача'}:\n${text}`, {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "✅ Підтвердити", callback_data: `approve_${trackId}` }]
                ]
            }
        });

        bot.sendMessage(chatId, "⏳ Ваше посилання прийнято та відправлено на модерацію адміністратору!");
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});