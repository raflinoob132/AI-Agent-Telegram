const { updateItemPrices } = require('../sheets');

async function updatePrice(bot, chatId, action) {
  try {
    const { item_name, cost_price, sell_price } = action;
    
    if (!item_name || (cost_price === undefined && sell_price === undefined)) {
      bot.sendMessage(chatId, 'Format perintah ubah harga tidak valid. Gunakan format: Ubah harga [nama_barang] harga modal [harga_modal] harga jual [harga_jual]');
      return;
    }
    
    // Update prices - pass null for prices that weren't specified
    const newCostPrice = cost_price !== undefined ? cost_price : null;
    const newSellPrice = sell_price !== undefined ? sell_price : null;
    
    await updateItemPrices(item_name, newCostPrice, newSellPrice);
    
    const costPriceText = newCostPrice !== null ? `Harga Modal: ${newCostPrice}` : '';
    const sellPriceText = newSellPrice !== null ? `Harga Jual: ${newSellPrice}` : '';
    const separator = newCostPrice !== null && newSellPrice !== null ? '\n' : '';
    
    bot.sendMessage(chatId, `✅ Harga barang "${item_name}" berhasil diperbarui!\n${costPriceText}${separator}${sellPriceText}`);
  } catch (error) {
    if (error.message === 'Item not found in inventory') {
      bot.sendMessage(chatId, `❌ Barang "${item_name}" tidak ditemukan dalam sistem.`);
    } else {
      console.error('Error in updatePrice:', error);
      bot.sendMessage(chatId, 'Terjadi kesalahan saat mengubah harga barang. Silakan coba lagi.');
    }
  }
}

module.exports = updatePrice;