import { LanguageType } from '../types';

export const detectLanguage = (text: string): LanguageType => {
  if (!text) return 'en';

  // Sinhala Unicode range: U+0D80 to U+0DFF
  const sinhalaRegex = /[\u0D80-\u0DFF]/;
  // Tamil Unicode range: U+0B80 to U+0BFF
  const tamilRegex = /[\u0B80-\u0BFF]/;

  if (sinhalaRegex.test(text)) {
    return 'si';
  }
  if (tamilRegex.test(text)) {
    return 'ta';
  }

  // Also check common Sinhala/Tamil transliterated keywords if applicable
  const lower = text.toLowerCase();
  if (lower.includes('kohomada') || lower.includes('ayubowan') || lower.includes('sthuthi')) {
    return 'si';
  }
  if (lower.includes('vanakkam') || lower.includes('nandri')) {
    return 'ta';
  }

  return 'en';
};
