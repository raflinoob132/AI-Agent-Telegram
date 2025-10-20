const stringSimilarity = require('string-similarity');

/**
 * Find similar items in the list based on name similarity
 * @param {string} itemName - The item name to compare
 * @param {Array} itemList - Array of existing items with names
 * @param {number} threshold - Similarity threshold (0-1, default 0.6)
 * @returns {Array} - Array of similar items found
 */
function findSimilarItems(itemName, itemList, threshold = 0.6) {
  const similarItems = [];
  
  for (const item of itemList) {
    // Get item name from the first column (index 0) of the sheet row
    const existingName = item[0] ? item[0].toString().toLowerCase() : '';
    const inputName = itemName.toLowerCase();
    
    // Calculate similarity
    const similarity = stringSimilarity.compareTwoStrings(existingName, inputName);
    
    if (similarity >= threshold) {
      similarItems.push({
        item: item,
        similarity: similarity,
        index: itemList.indexOf(item)
      });
    }
  }
  
  // Sort by similarity score (highest first)
  similarItems.sort((a, b) => b.similarity - a.similarity);
  
  return similarItems;
}

/**
 * Calculate similarity between two strings
 * @param {string} str1 
 * @param {string} str2 
 * @returns {number} - Similarity score between 0 and 1
 */
function calculateSimilarity(str1, str2) {
  return stringSimilarity.compareTwoStrings(str1.toLowerCase(), str2.toLowerCase());
}

module.exports = {
  findSimilarItems,
  calculateSimilarity
};