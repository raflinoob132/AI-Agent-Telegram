const { deleteItemFromSheet } = require('../sheets');

async function deleteItem(bot, chatId, action) {
  try {
    const { item_name } = action;
    
    if (!item_name) {
      bot.sendMessage(chatId, 'Format perintah hapus barang tidak valid. Gunakan format: Hapus item [nama_barang]');
      return;
    }
    
    await deleteItemFromSheet(item_name);
    
    bot.sendMessage(chatId, `✅ Barang "${item_name}" berhasil dihapus dari daftar!`);
  } catch (error) {
    if (error.message === 'Item not found') {
      bot.sendMessage(chatId, `❌ Barang "${item_name}" tidak ditemukan dalam daftar!`);
    } else {
      console.error('Error in deleteItem:', error);
      bot.sendMessage(chatId, 'Terjadi kesalahan saat menghapus barang. Silakan coba lagi.');
    }
  }
}

module.exports = deleteItem;