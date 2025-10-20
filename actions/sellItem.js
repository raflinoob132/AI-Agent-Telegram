const { recordSale } = require('../sheets');
const { findSimilarItems } = require('../utils/similarity');
const { formatMergeConfirmation } = require('../utils/formatResponse');

async function sellItem(bot, chatId, action) {
  try {
    const { item_name, quantity, unit = 'pcs' } = action;
    
    if (!item_name || !quantity) {
      bot.sendMessage(chatId, 'Format perintah jual barang tidak valid. Gunakan format: Terjual [nama_barang] [jumlah] [unit]');
      return;
    }
    
    // Get existing items to check for similarity
    const allData = await require('../sheets').getSheetData();
    const existingItems = allData.length > 1 ? allData.slice(1) : allData;
    
    // Find similar items
    const similarItems = findSimilarItems(item_name, existingItems, 0.6);
    
    if (similarItems.length > 0) {
      const mostSimilar = similarItems[0];
      await recordSale(mostSimilar.item[0], quantity);
      
      bot.sendMessage(
        chatId, 
        `✅ Penjualan "${mostSimilar.item[0]}" (${quantity} ${unit}) berhasil dicatat!\nStok sekarang: ${Math.max(0, parseInt(mostSimilar.item[1]) - quantity)}`
      );
    } else {
      await recordSale(item_name, quantity);
      
      bot.sendMessage(
        chatId, 
        `✅ Penjualan "${item_name}" (${quantity} ${unit}) berhasil dicatat!`
      );
    }
  } catch (error) {
    if (error.message.includes('stok tidak mencukupi')) {
      bot.sendMessage(chatId, `❌ ${error.message}`);
    } else {
      console.error('Error in sellItem:', error);
      bot.sendMessage(chatId, 'Terjadi kesalahan saat mencatat penjualan. Silakan coba lagi.');
    }
  }
}

module.exports = sellItem;