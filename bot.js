const TelegramBot = require('node-telegram-bot-api');
const { processUserQuery } = require('./groqAgent');
const { helpMessage } = require('./actions/help');

const token = process.env.TELEGRAM_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// Import action handlers
const addItemModule = require('./actions/addItem');
const sellItem = require('./actions/sellItem');
const getStock = require('./actions/getStock');
const deleteItem = require('./actions/deleteItem');
const getTotal = require('./actions/getTotal');
const getReport = require('./actions/getReport');
const getProfit = require('./actions/getProfit');
const mergeItem = require('./actions/mergeItem');
const updatePrice = require('./actions/updatePrice');

function initializeBot() {
  console.log('Bot is starting...');

  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, 'Halo! Saya adalah AI Retail Assistant. Silakan kirimkan perintah Anda.');
  });

  bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, helpMessage);
  });

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const userMessage = msg.text;

    // Ignore command messages (starting with /)
    if (userMessage.startsWith('/')) {
      return;
    }

    // Check if this is a response to a merge confirmation
    if (addItemModule.handleMergeResponse(chatId, userMessage)) {
      return; // Handled as merge response
    }

    try {
      // Process the user query through the AI agent
      const action = await processUserQuery(userMessage);
      
      if (action) {
        // Route to the appropriate action handler
        switch(action.action) {
          case 'add_item':
            await addItemModule.addItem(bot, chatId, action);
            break;
          case 'sell_item':
            await sellItem(bot, chatId, action);
            break;
          case 'get_stock':
            await getStock(bot, chatId, action);
            break;
          case 'delete_item':
            await deleteItem(bot, chatId, action);
            break;
          case 'get_total':
            await getTotal(bot, chatId, action);
            break;
          case 'get_report':
            await getReport(bot, chatId, action);
            break;
          case 'get_profit':
            await getProfit(bot, chatId, action);
            break;
          case 'merge_item':
            await mergeItem(bot, chatId, action);
            break;
          case 'update_price':
            await updatePrice(bot, chatId, action);
            break;
          default:
            bot.sendMessage(chatId, 'Perintah tidak dikenali. Silakan coba lagi atau ketik /help untuk bantuan.');
        }
      } else {
        bot.sendMessage(chatId, 'Maaf, saya tidak bisa memahami perintah Anda. Silakan coba lagi atau ketik /help untuk bantuan.');
      }
    } catch (error) {
      console.error('Error processing message:', error);
      bot.sendMessage(chatId, 'Terjadi kesalahan saat memproses perintah Anda. Silakan coba lagi.');
    }
  });

  console.log('Bot is now running...');
  return bot;
}

module.exports = { initializeBot };