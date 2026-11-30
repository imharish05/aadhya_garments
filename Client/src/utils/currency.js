import currencyJs from 'currency.js';

/**
 * Format a catalog / product price in INR (₹).
 */
export const formatPrice = (value) => {
  const numVal = Number(value || 0);
  return currencyJs(numVal, { symbol: '₹', precision: 0, formatWithSymbol: true }).format();
};

/**
 * Format an order amount in INR (₹).
 */
export const formatOrderAmount = (value) => {
  const numVal = Number(value || 0);
  return currencyJs(numVal, { symbol: '₹', precision: 0, formatWithSymbol: true }).format();
};

