// Define common unit conversions
const unitConversions = {
  'pcs': 1,
  'piece': 1,
  'buah': 1,
  'bh': 1,
  'p': 1,
  
  'lusin': 12,
  'dz': 12,
  
  'kodi': 20,
  
  'rim': 500,
  
  'kg': 1,  // For weight-based items
  'kilogram': 1,
  'gram': 0.001,
  'g': 0.001,
  
  'liter': 1,
  'l': 1,
  'ml': 0.001,
  
  'pack': 1,  // Can be configured per item
  'dus': 1,   // Can be configured per item
  'box': 1    // Can be configured per item
};

/**
 * Convert quantity from one unit to another
 * @param {number} quantity - The quantity to convert
 * @param {string} fromUnit - The source unit
 * @param {string} toUnit - The target unit (default: pcs)
 * @returns {number} - The converted quantity
 */
function convertUnit(quantity, fromUnit, toUnit = 'pcs') {
  const fromFactor = unitConversions[fromUnit.toLowerCase()] || 1;
  const toFactor = unitConversions[toUnit.toLowerCase()] || 1;
  
  // Convert to base unit (pcs) first, then to target unit
  const baseValue = quantity * fromFactor;
  return baseValue / toFactor;
}

/**
 * Get the conversion factor for a unit
 * @param {string} unit - The unit to get factor for
 * @returns {number} - Conversion factor relative to pcs
 */
function getUnitFactor(unit) {
  return unitConversions[unit.toLowerCase()] || 1;
}

/**
 * Check if two units are equivalent (for the same type of measurement)
 * @param {string} unit1 - First unit
 * @param {string} unit2 - Second unit
 * @returns {boolean} - True if units are equivalent
 */
function areEquivalentUnits(unit1, unit2) {
  const factor1 = getUnitFactor(unit1);
  const factor2 = getUnitFactor(unit2);
  return factor1 === factor2;
}

module.exports = {
  convertUnit,
  getUnitFactor,
  areEquivalentUnits
};