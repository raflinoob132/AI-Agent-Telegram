const { calculateProfitReport } = require('../sheets');

async function getTotal(bot, chatId, action) {
  try {
    // Calculate for today by default
    const report = await calculateProfitReport('today');
    
    bot.sendMessage(chatId, `💰 Total pendapatan hari ini: ${report.totalSales}\nLaba bersih: ${report.totalProfit}`);
  } catch (error) {
    console.error('Error in getTotal:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat menghitung total pendapatan. Silakan coba lagi.');
  }
}

module.exports = getTotal;