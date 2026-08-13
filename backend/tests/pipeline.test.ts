import { detectIntentAndLanguage } from '../src/ai/intentDetector';
import { detectLanguage } from '../src/ai/languageDetector';
import { messageDeduplicator } from '../src/utils/deduplicator';

describe('AI Engine & Pipeline Unit Tests', () => {
  it('should detect order tracking intent and extract order number', () => {
    const text = 'Hi, where is my order ORD1025?';
    const analysis = detectIntentAndLanguage(text);

    expect(analysis.intent).toBe('ORDER_TRACKING');
    expect(analysis.extractedOrderNumber).toBe('ORD1025');
    expect(analysis.requiresBusinessData).toBe(true);
  });

  it('should detect human agent intent', () => {
    const text = 'I want to speak with a human support agent representative';
    const analysis = detectIntentAndLanguage(text);

    expect(analysis.intent).toBe('HUMAN_AGENT');
    expect(analysis.requiresHuman).toBe(true);
  });

  it('should detect language correctly for Sinhala and Tamil', () => {
    const sinhalaText = 'ආයුබෝවන්, මගේ ඇණවුම කොහේද?';
    const tamilText = 'வணக்கம், எனது ஆர்டர் எங்கே?';
    const englishText = 'Hello, where is my package?';

    expect(detectLanguage(sinhalaText)).toBe('si');
    expect(detectLanguage(tamilText)).toBe('ta');
    expect(detectLanguage(englishText)).toBe('en');
  });

  it('should deduplicate messages correctly', () => {
    const msgId = 'wamid.test.12345';
    expect(messageDeduplicator.isDuplicate(msgId)).toBe(false);
    expect(messageDeduplicator.isDuplicate(msgId)).toBe(true);
  });
});
