const { getSheetData } = require('../sheets');
const { formatStockList } = require('../utils/formatResponse');

async function getStock(bot, chatId, action) {
  try {
    const data = await getSheetData();
    
    if (data.length === 0) {
      bot.sendMessage(chatId, 'Stok kosong. Tidak ada barang yang terdaftar.');
      return;
    }
    
    const message = formatStockList(data);
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error in getStock:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat mengambil data stok. Silakan coba lagi.');
  }
}

module.exports = getStock;