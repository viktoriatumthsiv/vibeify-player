const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const token = '8919454247:AAEKADJjPsWgUc_tSf1DLicvrRUebIOmrP0';
const bot = new TelegramBot(token, { polling: true });

bot.on('message', async (msg) => {
  if (msg.audio) {
    const fileId = msg.audio.file_id;
    const chatId = msg.chat.id;

  
    const fileLink = await bot.getFileLink(fileId);
    
    
    const filePath = path.join(__dirname, 'uploads', `${msg.audio.file_name || 'track.mp3'}`);
  
    bot.sendMessage(chatId, "Трек отримано! Відправляю на модерацію...");
  }
});

console.log('🤖 Бот запущений');