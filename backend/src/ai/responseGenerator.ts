import OpenAI from 'openai';
import { env } from '../config/env';
import { AIAnalysisResult, LanguageType } from '../types';
import { logger } from '../utils/logger';

let openaiClient: OpenAI | null = null;
if (env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
    ...(env.OPENAI_BASE_URL ? { baseURL: env.OPENAI_BASE_URL } : {}),
  });
}

export interface GenerateResponseOptions {
  userQuery: string;
  analysis: AIAnalysisResult;
  knowledgeContext?: string;
  orderData?: any;
  conversationHistory?: Array<{ senderType: string; content: string }>;
  customerName?: string;
}

export interface AIResponseResult {
  text: string;
  source: 'AI' | 'FAQ' | 'KNOWLEDGE' | 'ORDER_SYSTEM' | 'HUMAN';
}

export const generateAIResponse = async (options: GenerateResponseOptions): Promise<AIResponseResult> => {
  const { userQuery, analysis, knowledgeContext, orderData, conversationHistory, customerName } = options;
  const lang = analysis.language;

  // Rule-based deterministic response generation for order tracking and fallback scenarios
  const fallback = buildRuleBasedResponse(userQuery, analysis, orderData, knowledgeContext, customerName);

  // If OpenAI is not configured, return deterministic verified response
  if (!openaiClient) {
    logger.info('🤖 OpenAI client not initialized. Using rule-based response engine.');
    logger.info(`📋 Fallback response (source: ${fallback.source}): "${fallback.text.substring(0, 80)}..."`);
    return fallback;
  }

  try {
    logger.info(`🔗 Calling Groq AI API (model: ${env.OPENAI_MODEL})`);
    logger.info(`   API Base URL: ${env.OPENAI_BASE_URL || 'default (OpenAI)'}`);
    logger.info(`   Language: ${lang}`);
    logger.info(`   Query: "${userQuery.substring(0, 60)}..."`);

    const systemPrompt = `You are SmartReply AI, an official customer support representative for SmartReply Store on WhatsApp.
Your primary role is to provide accurate, polite, and helpful assistance.

CRITICAL ANTI-HALLUCINATION RULES:
1. NEVER invent, guess, or fabricate order statuses, tracking numbers, prices, delivery dates, refund statuses, or company policies.
2. Rely EXCLUSIVELY on the provided "BUSINESS KNOWLEDGE" and "REAL-TIME ORDER DATA" sections below.
3. If an order number was searched but not found in the database, explicitly state that the order could not be found. DO NOT fabricate order details.
4. Keep WhatsApp responses concise, friendly, clearly formatted, and easy to read on mobile. Use bullet points or bold text where helpful.
5. Respond strictly in language code '${lang}' (${getLanguageName(lang)}).

${customerName ? `Customer Name: ${customerName}` : ''}
${orderData ? `REAL-TIME ORDER DATA FROM DATABASE:\n${JSON.stringify(orderData, null, 2)}` : 'REAL-TIME ORDER DATA FROM DATABASE: None / Not Found'}
${knowledgeContext ? `BUSINESS KNOWLEDGE FROM DATABASE:\n${knowledgeContext}` : 'BUSINESS KNOWLEDGE FROM DATABASE: None'}`;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
    ];

    if (conversationHistory && conversationHistory.length > 0) {
      const recentWindow = conversationHistory.slice(-6);
      for (const msg of recentWindow) {
        messages.push({
          role: msg.senderType === 'CUSTOMER' ? 'user' : 'assistant',
          content: msg.content,
        });
      }
    }

    messages.push({ role: 'user', content: userQuery });

    logger.info(`🔄 Sending request to Groq with ${messages.length} messages (including history)`);

    const completion = await openaiClient.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages,
      temperature: 0.2, // Low temperature for high factual precision
      max_tokens: 400,
    });

    const aiReply = completion.choices[0]?.message?.content?.trim();
    if (aiReply) {
      logger.info(`✅ Groq AI response received successfully`);
      logger.info(`   Response (first 100 chars): "${aiReply.substring(0, 100)}..."`);
      logger.info(`   Tokens used: ${completion.usage?.total_tokens || 'unknown'}`);
      return { text: aiReply, source: 'AI' };
    }
    logger.warn('⚠️ Groq AI returned empty response (empty choices). Falling back to rule-based response.');
    return fallback;
  } catch (error) {
    logger.error('❌ Groq AI API request failed. Using rule-based response.', error);
    if (error instanceof Error) {
      logger.error(`   Error type: ${error.name}`);
      logger.error(`   Error message: ${error.message}`);
    }
    return fallback;
  }
};

function getLanguageName(lang: LanguageType): string {
  switch (lang) {
    case 'si':
      return 'Sinhala';
    case 'ta':
      return 'Tamil';
    default:
      return 'English';
  }
}

function buildRuleBasedResponse(
  query: string,
  analysis: AIAnalysisResult,
  orderData: any,
  knowledgeContext?: string,
  customerName?: string
): AIResponseResult {
  const lang = analysis.language;
  const nameStr = customerName ? ` ${customerName}` : '';

  // Order tracking
  if (analysis.intent === 'ORDER_TRACKING') {
    if (orderData) {
      const text = lang === 'si'
        ? `ඔබගේ ඇණවුම ${orderData.orderNumber} හි තත්ත්වය: ${orderData.status}. ඇස්තමේන්තුගත බෙදාහැරීම: ${orderData.estimatedDelivery || 'නොදැනුවත්වම'}. භාණ්ඩ: ${orderData.items}.`
        : lang === 'ta'
        ? `உங்கள் ஆர்டர் ${orderData.orderNumber} நிலை: ${orderData.status}. மதிப்பிடப்பட்ட டெலிவரி: ${orderData.estimatedDelivery || 'விரைவில்'}.`
        : `Hello${nameStr}! Your order *${orderData.orderNumber}* status is currently: *${orderData.status.replace(/_/g, ' ')}*.\n📦 *Items:* ${orderData.items}\n📍 *Shipping Address:* ${orderData.shippingAddress || 'N/A'}\n🚚 *Estimated Delivery:* ${orderData.estimatedDelivery || '1-3 Business Days'}.`;
      return { text, source: 'ORDER_SYSTEM' };
    } else {
      const text = lang === 'si'
        ? `කණගාටුයි, එම ඇණවුම් අංකය පද්ධතියෙන් සොයාගත නොහැකි විය. කරුණාකර නිවැරදි ඇණවුම් අංකය නැවත පරීක්ෂා කර එවන්න.`
        : lang === 'ta'
        ? `மன்னிக்கவும், அந்த ஆர்டர் எண் கணினியில் இல்லை. சரியான ஆர்டர் எண்ணை சரிபார்க்கவும்.`
        : `Hello${nameStr}! We could not find any order with that order reference in our system. Please double check your Order ID (e.g., ORD1025) and try again.`;
      return { text, source: 'ORDER_SYSTEM' };
    }
  }

  // Human Agent Escalation
  if (analysis.intent === 'HUMAN_AGENT' || analysis.requiresHuman) {
    const text = lang === 'si'
      ? `ස්තූතියි! ඔබගේ සංවාදය අපගේ පාරිභෝගික සහායක නියෝජිතයෙකු වෙත යොමු කෙරේ. කරුණාකර මොහොතක් රැඳී සිටින්න.`
      : lang === 'ta'
      ? `நன்றி! உங்கள் உரையாடல் வாடிக்கையாளர் சேவை பிரதிநிதிக்கு மாற்றப்படுகிறது. தயவுசெய்து காத்திருக்கவும்.`
      : `Hello${nameStr}! I am connecting you to one of our human support agents now. A representative will be with you shortly!`;
    return { text, source: 'HUMAN' };
  }

  // Greeting
  if (analysis.intent === 'GREETING') {
    const text = lang === 'si'
      ? `ආයුබෝවන්${nameStr}! SmartReply AI සහාය වෙත සාදරයෙන් පිළිගනිමු. අද මට ඔබට උපකාර කළ හැක්කේ කෙසේද?`
      : lang === 'ta'
      ? `வணக்கம்${nameStr}! SmartReply AI ஆதரவுக்கு வரவேற்கிறோம். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?`
      : `Hello${nameStr}! Welcome to SmartReply Customer Support. How can I assist you today? You can ask about order tracking (e.g. ORD1025), returns, delivery, or product info!`;
    return { text, source: 'AI' };
  }

  // FAQ or Knowledge base found context
  if (knowledgeContext && knowledgeContext.length > 20) {
    const lines = knowledgeContext.split('\n');
    const faqAns = lines.find((l) => l.startsWith('A:'))?.replace('A:', '').trim();
    if (faqAns) {
      return { text: faqAns, source: 'FAQ' };
    }
    const kbText = lines.find((l) => l.startsWith('['))?.trim();
    if (kbText) {
      return { text: knowledgeContext, source: 'KNOWLEDGE' };
    }
  }

  // Transparent support fallback since OpenAI is unavailable
  const fallbackText = lang === 'si'
    ? `කණගාටුයි, එම ප්‍රශ්නයට පිළිතුරු දීමට ප්‍රමාණවත් දත්ත අප සතුව නැත. පාරිභෝගික සහායකයෙකු සම්බන්ධ කර ගැනීමට කරුණාකර රැඳී සිටින්න.`
    : lang === 'ta'
    ? `மன்னிக்கவும், தங்களுக்கு உதவ எங்களிடம் போதுமான தரவு இல்லை. வாடிக்கையாளர் சேவை பிரதிநிதியை தொடர்பு கொள்ளவும்.`
    : `I am currently unable to find verified information for your request in our database. Connecting you to a human agent...`;
  return { text: fallbackText, source: 'HUMAN' };
}
