require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { initializeBot } = require('./bot');

// Start the bot
initializeBot();