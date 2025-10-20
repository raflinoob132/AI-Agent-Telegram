const { calculateProfitReport } = require('../sheets');
const { formatProfitReport } = require('../utils/formatResponse');

async function getReport(bot, chatId, action) {
  try {
    let period = 'today';
    if (action.period) {
      period = action.period;
    }
    
    const report = await calculateProfitReport(period);
    
    const message = formatProfitReport(report);
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error in getReport:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat membuat laporan. Silakan coba lagi.');
  }
}

module.exports = getReport;