const { findSimilarItems } = require('../utils/similarity');
const { formatMergeConfirmation } = require('../utils/formatResponse');

// Store pending merge confirmations per chat
const pendingMerges = {};

async function addItem(bot, chatId, action) {
  try {
    const { item_name, quantity, cost_price, sell_price, unit = 'pcs' } = action;
    
    // Check if this is adding to an existing item (prices not provided)
    if (!item_name || !quantity) {
      bot.sendMessage(chatId, 'Format perintah tambah barang tidak valid. Gunakan format: Tambah barang [nama] [jumlah] [unit] [harga_modal] [harga_jual]');
      return;
    }
    
    // If prices are provided, add item normally
    if (cost_price && sell_price) {
      // Continue with standard add item process
      // Get existing items to check for similarity
      const sheets = require('../sheets');
      const allData = await sheets.getSheetData();
      const existingItems = allData.length > 1 ? allData.slice(1) : allData;
      
      // Find similar items - normalize item names for comparison
      const normalizedExistingItems = existingItems.map(item => {
        if (item[0]) {
          return [item[0].toString().trim(), ...item.slice(1)];
        }
        return item;
      });
      const similarItems = findSimilarItems(item_name, normalizedExistingItems, 0.6);
      
      if (similarItems.length > 0) {
        // Store pending merge confirmation
        const mostSimilar = similarItems[0];
        pendingMerges[chatId] = {
          userInput: item_name,
          existingItem: mostSimilar.item[0],
          quantity: quantity,
          cost_price: cost_price,
          sell_price: sell_price,
          unit: unit,
          timestamp: Date.now()
        };
        
        // Ask user for confirmation
        const confirmationMessage = formatMergeConfirmation(item_name, mostSimilar.item[0]);
        bot.sendMessage(chatId, confirmationMessage);
        
        // Set timeout to clear pending merge after 1 minute
        setTimeout(() => {
          if (pendingMerges[chatId] && pendingMerges[chatId].timestamp === Date.now()) {
            delete pendingMerges[chatId];
          }
        }, 60000);
        
        return;
      }
      
      // If no similar items found, add directly
      const { addOrUpdateItem } = require('../sheets');
      await addOrUpdateItem(item_name, quantity, cost_price, sell_price, unit);
      
      bot.sendMessage(chatId, `✅ Barang "${item_name}" (${quantity} ${unit}) berhasil ditambahkan!\nHarga Modal: ${cost_price}\nHarga Jual: ${sell_price}\nTotal Modal: ${quantity * cost_price}`);
    } else {
      // If prices are not provided, we're adding to an existing item
      // Check if item exists in inventory
      const sheets = require('../sheets');
      const allData = await sheets.getSheetData();
      const existingItems = allData.length > 1 ? allData.slice(1) : allData;
      
      let itemExists = false;
      for (const item of existingItems) {
        if (item[0]) {
          // Normalize the names for comparison (trim spaces and convert to lowercase)
          const existingItemName = item[0].toString().trim().toLowerCase();
          const searchItemName = item_name.trim().toLowerCase();
          
          if (existingItemName === searchItemName) {
            itemExists = true;
            break;
          }
        }
      }
      
      if (!itemExists) {
        bot.sendMessage(chatId, `❌ Barang "${item_name}" belum terdaftar di sistem. Silakan tambahkan dengan harga terlebih dahulu.`);
        return;
      }
      
      // Add to existing item without changing prices
      const { addOrUpdateItem } = require('../sheets');
      await addOrUpdateItem(item_name, quantity, null, null, unit);
      
      bot.sendMessage(chatId, `✅ Stok "${item_name}" (${quantity} ${unit}) berhasil ditambahkan!`);
    }
  } catch (error) {
    console.error('Error in addItem:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat menambahkan barang. Silakan coba lagi.');
  }
}

// Handle user response to merge confirmation
function handleMergeResponse(chatId, userResponse) {
  const pendingMerge = pendingMerges[chatId];
  
  if (!pendingMerge) {
    return false; // No pending merge for this chat
  }
  
  // Clear pending merge
  delete pendingMerges[chatId];
  
  // Check if user confirmed
  if (userResponse.toLowerCase().includes('ya') || userResponse.toLowerCase().includes('y')) {
    // Add to existing item
    const { addOrUpdateItem } = require('../sheets');
    addOrUpdateItem(
      pendingMerge.existingItem, 
      pendingMerge.quantity, 
      pendingMerge.cost_price, 
      pendingMerge.sell_price,
      pendingMerge.unit
    ).then(() => {
      // In a real implementation, we would send confirmation to user
      console.log(`Merged ${pendingMerge.userInput} with ${pendingMerge.existingItem}`);
    }).catch(error => {
      console.error('Error merging items:', error);
    });
    
    return true;
  }
  
  // User declined, add as new item
  const { addOrUpdateItem } = require('../sheets');
  addOrUpdateItem(
    pendingMerge.userInput, 
    pendingMerge.quantity, 
    pendingMerge.cost_price, 
    pendingMerge.sell_price,
    pendingMerge.unit
  ).then(() => {
    // In a real implementation, we would send confirmation to user
    console.log(`Added ${pendingMerge.userInput} as new item`);
  }).catch(error => {
    console.error('Error adding new item:', error);
  });
  
  return true;
}

module.exports = { addItem, handleMergeResponse };