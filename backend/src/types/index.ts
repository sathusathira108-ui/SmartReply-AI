export type IntentType =
  | 'GREETING'
  | 'FAQ'
  | 'PRODUCT_QUERY'
  | 'ORDER_TRACKING'
  | 'DELIVERY_QUERY'
  | 'RETURN_REQUEST'
  | 'REFUND_REQUEST'
  | 'PAYMENT_ISSUE'
  | 'COMPLAINT'
  | 'HUMAN_AGENT'
  | 'UNKNOWN';

export type LanguageType = 'en' | 'si' | 'ta';

export interface ParsedIncomingMessage {
  customerPhone: string;
  customerName?: string;
  whatsappMessageId: string;
  messageType: 'text' | 'image' | 'location' | 'document' | 'other';
  text: string;
  timestamp: number;
}

export interface AIAnalysisResult {
  intent: IntentType;
  confidence: number;
  language: LanguageType;
  requiresBusinessData: boolean;
  requiresHuman: boolean;
  extractedOrderNumber?: string;
  suggestedAnswer?: string;
}

export interface UserJwtPayload {
  userId: string;
  email: string;
  role: 'ADMIN' | 'AGENT';
}
