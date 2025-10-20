const { calculateProfitReport } = require('../sheets');
const { formatProfitReport } = require('../utils/formatResponse');

async function getProfit(bot, chatId, action) {
  try {
    let period = 'today';
    let reportType = 'total';
    
    if (action.period) {
      period = action.period;
    }
    if (action.report_type) {
      reportType = action.report_type;
    }
    
    const report = await calculateProfitReport(period);
    
    let message = '';
    
    if (reportType === 'total') {
      message = `💰 Total Laba ${period === 'today' ? 'Hari Ini' : period === 'week' ? 'Minggu Ini' : 'Bulan Ini'}\n\n`;
      message += `Pendapatan: ${report.totalSales}\n`;
      message += `Biaya: ${report.totalCost}\n`;
      message += `Laba Bersih: ${report.totalProfit}`;
    } else if (reportType === 'top_selling') {
      message = `📊 Barang Terlaris ${period === 'today' ? 'Hari Ini' : period === 'week' ? 'Minggu Ini' : 'Bulan Ini'}\n\n`;
      if (report.topSelling && report.topSelling.length > 0) {
        report.topSelling.forEach((item, index) => {
          message += `${index + 1}. ${item.name}: ${item.sold} unit\n`;
        });
      } else {
        message += "Tidak ada data penjualan.";
      }
    } else {
      // Default to full report
      message = formatProfitReport(report);
    }
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error in getProfit:', error);
    bot.sendMessage(chatId, 'Terjadi kesalahan saat menghitung laba. Silakan coba lagi.');
  }
}

module.exports = getProfit;