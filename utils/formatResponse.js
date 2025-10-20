/**
 * Format stock list response for Telegram
 * @param {Array} stockData - Array of stock items
 * @returns {string} - Formatted message
 */
function formatStockList(stockData) {
  if (!stockData || stockData.length === 0) {
    return 'Stok kosong. Tidak ada barang yang terdaftar.';
  }

  let message = '📦 *Daftar Stok Barang*\n\n';
  
  // Skip header if it exists
  const stockItems = stockData.length > 1 ? stockData.slice(1) : stockData;
  
  if (stockItems.length === 0) {
    return 'Stok kosong. Tidak ada barang yang terdaftar.';
  }
  
  for (const row of stockItems) {
    // Ensure we have at least 9 columns (up to date), handling variable length rows
    if (row.length >= 8) {
      const itemName = row[0] || 'N/A';
      const quantity = row[1] || '0';
      const costPrice = row[2] || '0';
      const sellPrice = row[3] || '0';
      const sold = row[4] || '0';
      const totalCost = row[5] || '0';
      const totalSales = row[6] || '0';
      const profit = row[7] || '0';
      const date = (row.length > 8) ? (row[8] || 'N/A') : 'N/A';
      // We don't display the ID (row[9]) in the user-facing message
      
      message += `• *${itemName}*\n`;
      message += `  Stok: ${quantity}\n`;
      message += `  Harga Modal: ${costPrice}\n`;
      message += `  Harga Jual: ${sellPrice}\n`;
      message += `  Terjual: ${sold}\n`;
      message += `  Total Modal: ${totalCost}\n`;
      message += `  Total Penjualan: ${totalSales}\n`;
      message += `  Laba: ${profit}\n`;
      message += `  Tanggal: ${date}\n\n`;
    }
  }
  
  return message;
}

/**
 * Format profit report response for Telegram
 * @param {Object} report - Profit report data
 * @returns {string} - Formatted message
 */
function formatProfitReport(report) {
  if (!report) {
    return 'Tidak ada data laporan untuk ditampilkan.';
  }
  
  let message = '💰 *Laporan Keuangan*\n\n';
  message += `>Total Pendapatan: ${report.totalSales || 0}\n`;
  message += `Total Biaya: ${report.totalCost || 0}\n`;
  message += `Laba Bersih: ${report.totalProfit || 0}\n`;
  
  if (report.topSelling) {
    message += `\n barang terlaris:\n`;
    for (const item of report.topSelling) {
      message += `- ${item.name}: ${item.sold} unit\n`;
    }
  }
  
  return message;
}

/**
 * Format item merge confirmation message
 * @param {string} userInput - User's input item name
 * @param {string} existingItem - Existing item name in the database
 * @returns {string} - Confirmation message
 */
function formatMergeConfirmation(userInput, existingItem) {
  return `Apakah yang Anda maksud '${userInput}' adalah '${existingItem}'?\n\nSilakan jawab "ya" jika benar.`;
}

module.exports = {
  formatStockList,
  formatProfitReport,
  formatMergeConfirmation
};