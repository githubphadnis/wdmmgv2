// packages/1_shared/utils/currencyDetector.js

/**
 * Tries to detect currency from raw OCR text.
 * @param {string} text - The raw OCR text.
 * @returns {string} The detected 3-letter currency code (e.g., 'EUR').
 */
export function detectCurrencyFromText(text) {
    const t = (text || '').toUpperCase();

    // Strong signals
    if (t.includes('₹') || t.includes(' INR') || /\bRUPEE(S)?\b/.test(t)) return 'INR';
    if (t.includes('€') || t.includes(' EUR')) return 'EUR';
    if (t.includes('$') || t.includes(' USD')) return 'USD';

    // Geo hints (lightweight)
    if (/\bMUMBAI\b|\bINDIA\b/.test(t)) return 'INR';
    if (/\bGERMANY\b|\bBERLIN\b/.test(t)) return 'EUR';

    // Fallback to default
    return (process.env.DEFAULT_CURRENCY || 'EUR').toUpperCase();
} 
