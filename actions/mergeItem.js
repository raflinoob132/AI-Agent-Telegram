const { addOrUpdateItem } = require('../sheets');

async function mergeItem(bot, chatId, action) {
  try {
    const { item_name, quantity, cost_price, sell_price } = action;
    
    if (!item_name || !quantity || !cost_price || !sell_price) {
      bot.sendMessage(chatId, 'Format perintah merge item tidak valid.');
      return;
    }
    
    await addOrUpdateItem(item_name, quantity, cost_price, sell_price);
    
    bot.sendMessage(chatId, `✅ Barang "${item_name}" berhasil digabungkan!\nJumlah: ${quantity}\nHarga Modal: ${cost_price}\nHarga Jual: ${sell_price}`);
  } catch (error) {
    console.error('Error in mergeItem:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat menggabungkan barang. Silakan coba lagi.');
  }
}

module.exports = mergeItem;