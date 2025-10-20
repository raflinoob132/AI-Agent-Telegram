const { google } = require('googleapis');
const path = require('path');

// Google Sheets API setup
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

async function authorize() {
  try {
    // Using service account for authentication
    const auth = new google.auth.GoogleAuth({
      keyFile: path.join(__dirname, 'config', 'credentials.json'),
      scopes: SCOPES,
    });

    return auth;
  } catch (error) {
    console.error('Error loading credentials:', error);
    throw error;
  }
}

async function getSheetData(sheetName = 'Sheet1') {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // Updated range to include up to column J to accommodate ID column and other fields
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: `${sheetName}!A1:J`, // Updated to 10 columns to include ID
    });
    
    // Ensure each row has at least 10 columns for consistency (pad shorter rows)
    const data = response.data.values || [];
    const paddedData = data.map(row => {
      // Ensure each row has at least 10 columns, filling with empty strings if needed
      const paddedRow = [...row];
      while (paddedRow.length < 10) {
        paddedRow.push('');
      }
      return paddedRow;
    });
    
    return paddedData;
  } catch (error) {
    console.error('Error getting sheet data:', error);
    throw error;
  }
}

/**
 * Add new item to sheet or update existing item with unit information
 * If item exists and new prices are not provided, keep existing prices
 */
async function addOrUpdateItem(itemName, quantity, costPrice = null, sellPrice = null, unit = 'pcs') {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // First, check if item already exists
    const allData = await getSheetData();
    const date = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD
    let rowIndex = -1;
    
    // Skip header row if exists
    const dataRows = allData.length > 1 ? allData.slice(1) : allData;
    
    // Look for existing item
    for (let i = 0; i < dataRows.length; i++) {
      if (dataRows[i][0] && dataRows[i][0].toLowerCase() === itemName.toLowerCase()) {
        rowIndex = i + 1; // Add 1 since we skipped header
        break;
      }
    }
    
    // Get current values if item exists
    let currentStock = 0;
    let currentSold = 0;
    let currentTotalSales = 0;
    let currentTotalCost = 0;
    let currentCostPrice = 0;
    let currentSellPrice = 0;
    let itemId = `ITEM${Date.now()}`; // Generate a default ID for new items
    
    if (rowIndex !== -1) {
      // Get existing item data
      currentStock = parseInt(allData[rowIndex][1] || 0);
      currentCostPrice = parseFloat(allData[rowIndex][2] || 0);
      currentSellPrice = parseFloat(allData[rowIndex][3] || 0);
      currentSold = parseInt(allData[rowIndex][4] || 0);
      currentTotalCost = parseFloat(allData[rowIndex][5] || 0);
      currentTotalSales = parseFloat(allData[rowIndex][6] || 0);
      
      // Preserve the existing ID if it exists
      itemId = allData[rowIndex][0] ? `ID_${allData[rowIndex][0].replace(/\s+/g, '_').toLowerCase()}` : `ITEM${Date.now()}`;
    }
    
    // Use existing prices if new prices are not provided
    const finalCostPrice = costPrice !== null ? costPrice : currentCostPrice;
    const finalSellPrice = sellPrice !== null ? sellPrice : currentSellPrice;
    
    // Calculate new values based on the new addition
    const newStock = currentStock + quantity;
    
    // Calculate total cost based on the current stock and cost price
    const newTotalCost = newStock * finalCostPrice;
    
    // Calculate profit based on sold items using the current (or updated) sell price
    const profit = (finalSellPrice - finalCostPrice) * currentSold;
    
    // Prepare the data row with 10 columns (including ID column at index 9)
    const newRow = [
      itemName || '',
      newStock || 0,
      finalCostPrice || 0,
      finalSellPrice || 0,
      currentSold || 0,
      newTotalCost || 0,
      currentTotalSales || 0,  // This will be updated later when sales happen
      profit || 0,
      date,  // This ensures the date column is always populated
      itemId // Item ID in column 10 (index 9)
    ];
    
    if (rowIndex !== -1) {
      // Update existing row
      await sheets.spreadsheets.values.update({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: `Sheet1!A${rowIndex + 1}`, // +1 because sheets are 1-indexed and we skipped header
        valueInputOption: 'RAW',
        resource: {
          values: [newRow]
        }
      });
    } else {
      // Append new row
      await sheets.spreadsheets.values.append({
        spreadsheetId: process.env.GOOGLE_SHEET_ID,
        range: 'Sheet1!A1',
        valueInputOption: 'RAW',
        resource: {
          values: [newRow]
        }
      });
    }
    
    return { success: true, newRow, isUpdate: rowIndex !== -1, itemId };
  } catch (error) {
    console.error('Error adding/updating item to sheet:', error);
    throw error;
  }
}

/**
 * Record a sale and update item data
 */
async function recordSale(itemName, quantity) {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // Get all data to find the item
    const allData = await getSheetData();
    
    if (allData.length <= 1) {
      throw new Error('No items found in inventory');
    }
    
    let itemIndex = -1;
    
    // Find the item
    for (let i = 1; i < allData.length; i++) { // Start from 1 to skip header
      if (allData[i][0] && allData[i][0].toLowerCase() === itemName.toLowerCase()) {
        itemIndex = i;
        break;
      }
    }
    
    if (itemIndex === -1) {
      throw new Error('Item not found in inventory');
    }
    
    // Get current values
    const currentRow = allData[itemIndex];
    const currentStock = parseInt(currentRow[1] || 0);
    const costPrice = parseFloat(currentRow[2] || 0);
    const sellPrice = parseFloat(currentRow[3] || 0);
    const currentSold = parseInt(currentRow[4] || 0);
    const totalCost = parseFloat(currentRow[5] || 0);
    const currentTotalSales = parseFloat(currentRow[6] || 0);
    const currentProfit = parseFloat(currentRow[7] || 0);
    const savedDate = currentRow[8] || new Date().toISOString().split('T')[0]; // Preserve or update date
    const itemId = currentRow[9] || `ID_${itemName.replace(/\s+/g, '_').toLowerCase()}`; // Get existing or create ID
    
    // Check if there's enough stock
    if (currentStock < quantity) {
      throw new Error(`Stok tidak mencukupi. Tersedia: ${currentStock}, diminta: ${quantity}`);
    }
    
    // Calculate new values
    const newStock = currentStock - quantity;
    const newSold = currentSold + quantity;
    
    // For total sales, we add the sales value of this transaction to the existing total
    // This ensures we're accurately tracking total revenue from sales
    const salesValue = quantity * sellPrice;
    const newTotalSales = currentTotalSales + salesValue;
    const newProfit = (sellPrice - costPrice) * newSold;
    
    // Ensure the updated row has all 10 columns to prevent misalignment (including ID)
    const updatedRow = [
      itemName || '',
      newStock || 0,
      costPrice || 0,
      sellPrice || 0,
      newSold || 0,
      totalCost || 0,
      newTotalSales || 0,
      newProfit || 0,
      new Date().toISOString().split('T')[0],  // Updated date to today
      itemId // Include the item ID
    ];
    
    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: `Sheet1!A${itemIndex + 1}`, // +1 because sheets are 1-indexed
      valueInputOption: 'RAW',
      resource: {
        values: [updatedRow]
      }
    });
    
    // Also add to history sheet
    await addToHistory(itemName, quantity, 'sale', sellPrice);
    
    return { success: true, updatedRow };
  } catch (error) {
    console.error('Error recording sale:', error);
    throw error;
  }
}

/**
 * Add transaction to history sheet
 */
async function addToHistory(itemName, quantity, type, price) {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'History!A1', // Append to History sheet
      valueInputOption: 'RAW',
      resource: {
        values: [[itemName, quantity, type, price, date, time]]
      }
    });
  } catch (error) {
    // Don't throw error for history logging as it's not critical
    console.error('Error adding to history:', error);
  }
}

async function deleteItemFromSheet(itemName) {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // First, get all data
    const allData = await getSheetData();
    
    // Find the item to delete
    let rowIndex = -1;
    for (let i = 1; i < allData.length; i++) { // Start from 1 to skip header
      if (allData[i][0] && allData[i][0].toLowerCase() === itemName.toLowerCase()) {
        rowIndex = i;
        break;
      }
    }
    
    if (rowIndex === -1) {
      throw new Error('Item not found');
    }
    
    // Delete the row
    const response = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      resource: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: 0, // Assuming first sheet, adjust as needed
              dimension: 'ROWS',
              startIndex: rowIndex,
              endIndex: rowIndex + 1
            }
          }
        }]
      }
    });
    
    return response;
  } catch (error) {
    console.error('Error deleting item from sheet:', error);
    throw error;
  }
}

/**
 * Calculate profit report
 */
async function calculateProfitReport(period = 'today') {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    const allData = await getSheetData();
    
    // Skip header row
    const dataRows = allData.length > 1 ? allData.slice(1) : [];
    
    let totalSales = 0;
    let totalCost = 0;
    let totalProfit = 0;
    const topSelling = [];
    
    const currentDate = new Date();
    
    for (const row of dataRows) {
      if (row.length >= 9) { // Ensure row has all required columns (including date at index 8)
        const dateStr = row[8] || '';
        const rowSales = parseFloat(row[6]) || 0;
        const rowCost = parseFloat(row[5]) || 0;
        const rowProfit = parseFloat(row[7]) || 0;
        const itemName = row[0] || '';
        const sold = parseInt(row[4]) || 0;
        
        
        // Handle the date comparison - be more flexible with date formats
        // Include records with missing/invalid dates in all reports for backward compatibility
        if (!dateStr || dateStr === 'N/A' || dateStr.trim() === '') {
          // If no date is set, include in all reports since we don't know the date
          shouldInclude = true;
        } else {
          try {
            // Try to parse the date string
            let rowDate = null;
            
            // If it's in YYYY-MM-DD format
            if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
              rowDate = new Date(dateStr);
            } else {
              // Try to parse as other formats
              rowDate = new Date(dateStr);
            }
            
            // Check if date parsing was successful
            if (isNaN(rowDate.getTime())) {
              // If date parsing failed, default behavior
              shouldInclude = (period !== 'today' && period !== 'week' && period !== 'month');
            } else {
              if (period === 'today') {
                const today = new Date();
                // Compare just the date part (year, month, day)
                shouldInclude = 
                  rowDate.getFullYear() === today.getFullYear() &&
                  rowDate.getMonth() === today.getMonth() && 
                  rowDate.getDate() === today.getDate();
              } else if (period === 'week') {
                // Calculate the start of the week (7 days ago)
                const weekAgo = new Date();
                weekAgo.setDate(currentDate.getDate() - 7);
                // Include if the row date is greater than or equal to 7 days ago
                shouldInclude = rowDate >= weekAgo;
              } else if (period === 'month') {
                // Compare just the year and month
                shouldInclude = 
                  rowDate.getFullYear() === currentDate.getFullYear() &&
                  rowDate.getMonth() === currentDate.getMonth();
              } else {
                shouldInclude = true; // For all time
              }
            }
          } catch (e) {
            // If any error occurs in date parsing, include in all-time but not specific periods
            shouldInclude = (period !== 'today' && period !== 'week' && period !== 'month');
          }
        }
        
        if (shouldInclude) {
          totalSales += rowSales;
          totalCost += rowCost;
          totalProfit += rowProfit;
          
          // Add to top selling if has sales
          if (sold > 0) {
            topSelling.push({ name: itemName, sold: sold });
          }
        }
      }
    }
    
    // Sort top selling by quantity sold
    topSelling.sort((a, b) => b.sold - a.sold);
    
    return {
      totalSales,
      totalCost,
      totalProfit,
      topSelling: topSelling.slice(0, 5) // Return top 5 selling items
    };
  } catch (error) {
    console.error('Error calculating profit report:', error);
    throw error;
  }
}

/**
 * Update item prices (cost and sell price) without changing inventory
 */
async function updateItemPrices(itemName, newCostPrice = null, newSellPrice = null) {
  try {
    const auth = await authorize();
    const sheets = google.sheets({ version: 'v4', auth });
    
    // Get all data to find the item
    const allData = await getSheetData();
    
    if (allData.length <= 1) {
      throw new Error('No items found in inventory');
    }
    
    let itemIndex = -1;
    
    // Find the item
    for (let i = 1; i < allData.length; i++) { // Start from 1 to skip header
      if (allData[i][0] && allData[i][0].toLowerCase() === itemName.toLowerCase()) {
        itemIndex = i;
        break;
      }
    }
    
    if (itemIndex === -1) {
      throw new Error('Item not found in inventory');
    }
    
    // Get current values
    const currentRow = allData[itemIndex];
    const currentStock = parseInt(currentRow[1] || 0);
    const currentCostPrice = parseFloat(currentRow[2] || 0);
    const currentSellPrice = parseFloat(currentRow[3] || 0);
    const currentSold = parseInt(currentRow[4] || 0);
    const currentTotalCost = parseFloat(currentRow[5] || 0);
    const currentTotalSales = parseFloat(currentRow[6] || 0);
    const currentProfit = parseFloat(currentRow[7] || 0);
    const savedDate = currentRow[8] || new Date().toISOString().split('T')[0];
    const itemId = currentRow[9] || `ID_${itemName.replace(/\s+/g, '_').toLowerCase()}`;
    
    // Use new prices if provided, otherwise keep existing prices
    const finalCostPrice = newCostPrice !== null ? newCostPrice : currentCostPrice;
    const finalSellPrice = newSellPrice !== null ? newSellPrice : currentSellPrice;
    
    // Recalculate profit with new prices
    const newProfit = (finalSellPrice - finalCostPrice) * currentSold;
    
    // Recalculate total cost based on new cost price
    const newTotalCost = currentStock * finalCostPrice;
    
    // Create updated row with new prices
    const updatedRow = [
      currentRow[0] || '',  // Keep the same name
      currentStock,
      finalCostPrice,
      finalSellPrice,
      currentSold,
      newTotalCost,
      currentTotalSales,  // Keep existing total sales
      newProfit,
      new Date().toISOString().split('T')[0],  // Update date
      itemId
    ];
    
    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: `Sheet1!A${itemIndex + 1}`, // +1 because sheets are 1-indexed
      valueInputOption: 'RAW',
      resource: {
        values: [updatedRow]
      }
    });
    
    return { success: true, updatedRow };
  } catch (error) {
    console.error('Error updating item prices:', error);
    throw error;
  }
}

module.exports = {
  getSheetData,
  addOrUpdateItem,
  recordSale,
  deleteItemFromSheet,
  updateItemPrices,  // Added new function
  calculateProfitReport,
  addToHistory
};