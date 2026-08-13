import { IntentType, AIAnalysisResult, LanguageType } from '../types';
import { detectLanguage } from './languageDetector';

export const detectIntentAndLanguage = (text: string): AIAnalysisResult => {
  const language: LanguageType = detectLanguage(text);
  const lower = text.toLowerCase();

  // Extract potential Order Number (e.g. ORD1025 or ORD-1025 or #1025)
  const orderMatch = text.match(/\b(ORD-?\d{4,6}|#\d{4,6})\b/i);
  const extractedOrderNumber = orderMatch ? orderMatch[0].toUpperCase().replace('-', '') : undefined;

  let intent: IntentType = 'UNKNOWN';
  let confidence = 0.7;
  let requiresBusinessData = false;
  let requiresHuman = false;

  // Helper function to check multilingual keywords
  const matchesKeywords = (keywords: string[]): boolean => {
    return keywords.some(kw => lower.includes(kw.toLowerCase()));
  };

  // 1. Human Agent Escalation Check (Multilingual)
  const humanKeywords = [
    'human', 'agent', 'person', 'representative', 'speak to someone', 'call me',
    'manager', 'talk to human', 'manusya', 'ekanam', 'manushya', 'agent', // Sinhala
    'manidhan', 'alavali', 'velai', // Tamil
  ];
  
  if (matchesKeywords(humanKeywords)) {
    intent = 'HUMAN_AGENT';
    confidence = 0.98;
    requiresHuman = true;
  }
  // 2. Order Tracking (Multilingual)
  else if (
    extractedOrderNumber ||
    matchesKeywords([
      'where is my order', 'track order', 'order status', 'my order', 'delivery status',
      'enava', 'yaanava', 'anvarum', 'sannaasa', 'sandanaya', // Sinhala
      'enakku', 'ardaram', 'irukku', 'evada', 'yenda', // Tamil
    ])
  ) {
    intent = 'ORDER_TRACKING';
    confidence = 0.95;
    requiresBusinessData = true;
  }
  // 3. Return / Refund Request (Multilingual)
  else if (
    matchesKeywords(['return', 'exchange', 'exchange', 'kurala', 'badala deewa', 'palipatana', 'kiri wela']) ||
    matchesKeywords(['refund', 'money back', 'currency', 'kasa', 'rata', 'paitikal'])
  ) {
    if (matchesKeywords(['refund', 'money back', 'currency', 'kasa', 'rata', 'paitikal'])) {
      intent = 'REFUND_REQUEST';
    } else {
      intent = 'RETURN_REQUEST';
    }
    confidence = 0.9;
    requiresBusinessData = true;
  }
  // 4. Payment Issue (Multilingual)
  else if (
    matchesKeywords([
      'payment', 'card failed', 'charged twice', 'cod', 'cash on delivery',
      'sudu', 'isura', 'card', 'diwal', // Sinhala
      'sampaddu', 'credit', 'debit', 'cashcard', // Tamil
    ])
  ) {
    intent = 'PAYMENT_ISSUE';
    confidence = 0.88;
    requiresBusinessData = true;
  }
  // 5. Delivery Query (Multilingual)
  else if (
    matchesKeywords([
      'delivery time', 'shipping fee', 'how long delivery', 'ship to',
      'sandanaya', 'wagakala', 'wanda', 'diwasa', // Sinhala
      'azhaikutuku', 'naal', 'kuri', // Tamil
    ])
  ) {
    intent = 'DELIVERY_QUERY';
    confidence = 0.9;
    requiresBusinessData = true;
  }
  // 6. Product Query (Multilingual)
  else if (
    matchesKeywords([
      'price', 'cost', 'stock', 'available', 'buy', 'specs', 'warranty',
      'mulya', 'rate', 'thula', 'stok', 'karapu', 'widihit', // Sinhala
      'vilai', 'kasini', 'stock', 'irukku', 'vaankal', 'vaankal', // Tamil
    ])
  ) {
    intent = 'PRODUCT_QUERY';
    confidence = 0.85;
    requiresBusinessData = true;
  }
  // 7. Greeting (Multilingual)
  else if (
    lower === 'hi' ||
    lower === 'hello' ||
    lower === 'hey' ||
    lower.startsWith('good morning') ||
    lower.startsWith('good evening') ||
    matchesKeywords(['ayubowan', 'vanakkam', 'namaste', 'komon', 'howdu'])
  ) {
    intent = 'GREETING';
    confidence = 0.99;
  }
  // 8. FAQ general (Multilingual)
  else if (
    matchesKeywords([
      'opening hours', 'location', 'address', 'contact',
      'kalakala', 'sthana', 'deewatuva', 'sanwada', // Sinhala
      'neram', 'idam', 'iruppuram', 'thalapi', // Tamil
    ])
  ) {
    intent = 'FAQ';
    confidence = 0.92;
    requiresBusinessData = true;
  }
  // 9. Complaint (Multilingual)
  else if (
    matchesKeywords([
      'bad service', 'damaged', 'broken', 'scam', 'terrible', 'angry',
      'kota', 'hadala', 'bhaya', 'viyalapanaya', 'kopa', // Sinhala
      'keta', 'vali', 'suttu', 'odhikam', 'kodukam', // Tamil
    ])
  ) {
    intent = 'COMPLAINT';
    confidence = 0.92;
    requiresHuman = true;
  }

  return {
    intent,
    confidence,
    language,
    requiresBusinessData,
    requiresHuman,
    extractedOrderNumber,
  };
};
