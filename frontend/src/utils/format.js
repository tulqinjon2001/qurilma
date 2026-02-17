/**
 * Narxni formatlash funksiyasi
 * @param {number|string} price - Narx
 * @returns {string} Formatlangan narx
 */
export const formatPrice = (price) => {
  return `$${Number(price).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
};
