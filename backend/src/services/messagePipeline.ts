import { prisma } from '../config/db';
import { ParsedIncomingMessage } from '../types';
import { messageDeduplicator } from '../utils/deduplicator';
import { detectIntentAndLanguage } from '../ai/intentDetector';
import { retrieveKnowledge } from '../ai/knowledgeRetriever';
import { generateAIResponse } from '../ai/responseGenerator';
import { whatsappService } from './whatsappService';
import { emitEvent } from './socketService';
import { logger } from '../utils/logger';

export interface PipelineResult {
  success: boolean;
  isDuplicate?: boolean;
  conversationId?: string;
  customerPhone?: string;
  detectedIntent?: string;
  detectedLanguage?: string;
  replyText?: string;
  mode?: string;
  escalated?: boolean;
  source?: string;
}

export class MessagePipeline {
  /**
   * Processes incoming customer message end-to-end.
   * Shared by both Meta WhatsApp Webhook and Development Message Simulator.
   */
  public async processIncomingMessage(parsed: ParsedIncomingMessage): Promise<PipelineResult> {
    logger.info(`⏳ Processing incoming message: phone=${parsed.customerPhone}, text="${parsed.text}"`);

    // 1. In-memory fast layer check
    if (parsed.whatsappMessageId && messageDeduplicator.isDuplicate(parsed.whatsappMessageId)) {
      logger.warn(`🔄 DUPLICATE (in-memory cache) skipped: ${parsed.whatsappMessageId}`);
      return { success: true, isDuplicate: true };
    }

    // 2. Persistent database deduplication check
    if (parsed.whatsappMessageId) {
      try {
        const existing = await prisma.message.findUnique({
          where: { whatsappMessageId: parsed.whatsappMessageId },
        });
        if (existing) {
          logger.warn(`🔄 DUPLICATE (database) skipped: ${parsed.whatsappMessageId}`);
          return { success: true, isDuplicate: true };
        }
      } catch (dbError) {
        logger.error('Deduplication database check failed', dbError);
      }
    }

    try {
      const cleanPhone = parsed.customerPhone.replace(/[^\d+]/g, '');

      // Find or Create Customer
      let customer = await prisma.customer.findUnique({
        where: { phone: cleanPhone },
      });

      if (!customer) {
        logger.info(`👤 Creating new customer: ${cleanPhone}`);
        customer = await prisma.customer.create({
          data: {
            name: parsed.customerName || cleanPhone,
            phone: cleanPhone,
            language: 'en',
            totalConversations: 1,
            lastContact: new Date(),
          },
        });
      } else {
        logger.info(`👤 Existing customer found: ${customer.id}`);
        await prisma.customer.update({
          where: { id: customer.id },
          data: {
            lastContact: new Date(),
            ...(parsed.customerName && customer.name === cleanPhone ? { name: parsed.customerName } : {}),
          },
        });
      }

      // Find or Create Active Conversation
      let conversation = await prisma.conversation.findFirst({
        where: {
          customerId: customer.id,
          status: { in: ['OPEN', 'ASSIGNED'] },
        },
        orderBy: { updatedAt: 'desc' },
      });

      if (!conversation) {
        logger.info(`💬 Creating new conversation for customer`);
        conversation = await prisma.conversation.create({
          data: {
            customerId: customer.id,
            status: 'OPEN',
            mode: 'AI',
            detectedLanguage: 'en',
          },
        });

        await prisma.customer.update({
          where: { id: customer.id },
          data: { totalConversations: { increment: 1 } },
        });

        emitEvent('conversation:new', conversation);
      } else {
        logger.info(`💬 Using existing conversation: ${conversation.id}, mode: ${conversation.mode}`);
      }

      // Store Incoming Message with unique constraint protection
      let customerMsg;
      try {
        customerMsg = await prisma.message.create({
          data: {
            conversationId: conversation.id,
            senderType: 'CUSTOMER',
            content: parsed.text,
            whatsappMessageId: parsed.whatsappMessageId,
            status: 'READ',
          },
        });
        logger.info(`💾 Stored incoming customer message in DB: ${customerMsg.id}`);
      } catch (createError: any) {
        // Handle unique constraint race condition
        if (createError.code === 'P2002') {
          logger.warn(`🔄 Race condition: Duplicate message ID blocked: ${parsed.whatsappMessageId}`);
          return { success: true, isDuplicate: true };
        }
        throw createError;
      }

      // Emit real-time events for incoming message
      emitEvent('message:new', customerMsg);
      emitEvent('conversation:updated', { ...conversation, lastMessage: parsed.text });

      // Mark as read on WhatsApp if valid wamid
      if (parsed.whatsappMessageId && !parsed.whatsappMessageId.startsWith('sim_')) {
        whatsappService.markMessageAsRead(parsed.whatsappMessageId);
      }

      // Check Conversation Mode
      if (conversation.mode === 'HUMAN') {
        logger.info(`⚠️ Conversation is in HUMAN mode. Suppressing AI auto-reply.`);
        return {
          success: true,
          conversationId: conversation.id,
          customerPhone: cleanPhone,
          mode: 'HUMAN',
        };
      }

      // AI Intent & Language Detection
      logger.info(`🔍 Detecting intent and language for: "${parsed.text}"`);
      const analysis = detectIntentAndLanguage(parsed.text);
      logger.info(`✅ Intent: ${analysis.intent}, Language: ${analysis.language}, Confidence: ${analysis.confidence}`);


      // Update customer language preference if detected differently
      if (analysis.language && analysis.language !== conversation.detectedLanguage) {
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            detectedLanguage: analysis.language,
            lastIntent: analysis.intent,
          },
        });
        await prisma.customer.update({
          where: { id: customer.id },
          data: { language: analysis.language },
        });
      } else {
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: { lastIntent: analysis.intent },
        });
      }

      // Human Escalation Trigger
      if (analysis.intent === 'HUMAN_AGENT' || analysis.requiresHuman) {
        // Switch to HUMAN mode
        const updatedConv = await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            mode: 'HUMAN',
            status: 'ASSIGNED',
          },
        });

        // Create Escalation ticket
        const escalation = await prisma.escalation.create({
          data: {
            conversationId: conversation.id,
            customerId: customer.id,
            reason: `Customer requested support / detected ${analysis.intent}`,
            priority: analysis.intent === 'COMPLAINT' ? 'HIGH' : 'MEDIUM',
            status: 'OPEN',
          },
        });

        const transferMsg =
          analysis.language === 'si'
            ? 'ඔබගේ සංවාදය අපගේ පාරිභෝගික සහායක නියෝජිතයෙකු වෙත යොමු කෙරේ. කරුණාකර මොහොතක් රැඳී සිටින්න.'
            : analysis.language === 'ta'
            ? 'உங்கள் உரையாடல் வாடிக்கையாளர் சேவை பிரதிநிதிக்கு மாற்றப்படுகிறது. தயவுசெய்து காத்திருக்கவும்.'
            : 'Connecting you to our human support team now. A representative will respond shortly!';

        // Send transfer message to customer
        const wamid = await whatsappService.sendTextMessage(cleanPhone, transferMsg);

        const aiSystemMsg = await prisma.message.create({
          data: {
            conversationId: conversation.id,
            senderType: 'SYSTEM',
            content: transferMsg,
            whatsappMessageId: wamid || undefined,
            status: 'SENT',
          },
        });

        emitEvent('message:new', aiSystemMsg);
        emitEvent('conversation:updated', updatedConv);
        emitEvent('escalation:new', escalation);

        return {
          success: true,
          conversationId: conversation.id,
          customerPhone: cleanPhone,
          detectedIntent: analysis.intent,
          detectedLanguage: analysis.language,
          replyText: transferMsg,
          mode: 'HUMAN',
          escalated: true,
          source: 'HUMAN',
        };
      }

      // Business Order Data Retrieval (Anti-Hallucination)
      let orderData: any = null;
      if (analysis.extractedOrderNumber) {
        orderData = await prisma.order.findUnique({
          where: { orderNumber: analysis.extractedOrderNumber },
        });
      } else if (analysis.intent === 'ORDER_TRACKING') {
        // Fetch customer's latest order
        orderData = await prisma.order.findFirst({
          where: { customerId: customer.id },
          orderBy: { createdAt: 'desc' },
        });
      }

      // Knowledge Retrieval
      const knowledge = await retrieveKnowledge(parsed.text);

      // Conversation History (Memory)
      const history = await prisma.message.findMany({
        where: { conversationId: conversation.id },
        orderBy: { createdAt: 'asc' },
        take: 8,
      });

      // AI Response Generation
      logger.info(`🤖 Generating AI response for intent: ${analysis.intent}, language: ${analysis.language}`);
      const replyResult = await generateAIResponse({
        userQuery: parsed.text,
        analysis,
        knowledgeContext: knowledge.contextSummary,
        orderData,
        conversationHistory: history.map((m) => ({ senderType: m.senderType, content: m.content })),
        customerName: customer.name,
      });

      const replyText = replyResult.text;
      const responseSource = replyResult.source;
      logger.info(`💬 AI Response generated (source: ${responseSource}): "${replyText.substring(0, 80)}..."`);

      // Send Reply via WhatsApp API
      logger.info(`📨 Attempting to send WhatsApp response to ${cleanPhone}`);
      const outgoingWamid = await whatsappService.sendTextMessage(cleanPhone, replyText);
      
      if (outgoingWamid) {
        logger.info(`✅ Response sent successfully with WAMID: ${outgoingWamid}`);
      } else {
        logger.error(`❌ Failed to send response! WAMID is null`);
      }

      // Store Outgoing Message
      const aiReplyMsg = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderType: responseSource === 'HUMAN' ? 'SYSTEM' : 'AI',
          content: replyText,
          whatsappMessageId: outgoingWamid || undefined,
          status: outgoingWamid ? 'SENT' : 'DELIVERED',
        },
      });
      logger.info(`💾 Stored outgoing response in DB: ${aiReplyMsg.id}`);

      // If OpenAI failed or query could not be resolved, and we escalated to HUMAN mode
      if (responseSource === 'HUMAN') {
        logger.warn(`⚠️ Escalating to HUMAN mode (AI could not answer)`);
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: { mode: 'HUMAN', status: 'ASSIGNED' },
        });
        const escalation = await prisma.escalation.create({
          data: {
            conversationId: conversation.id,
            customerId: customer.id,
            reason: `AI was unable to answer query. Automated escalation fallback.`,
            priority: 'MEDIUM',
            status: 'OPEN',
          },
        });
        emitEvent('escalation:new', escalation);
      }

      // Emit real-time dashboard events
      emitEvent('message:new', aiReplyMsg);
      emitEvent('conversation:updated', { ...conversation, lastMessage: replyText, mode: responseSource === 'HUMAN' ? 'HUMAN' : conversation.mode });
      emitEvent('analytics:updated', { timestamp: Date.now() });

      logger.info(`✅ Pipeline execution successful. Returning result.`);

      return {
        success: true,
        conversationId: conversation.id,
        customerPhone: cleanPhone,
        detectedIntent: analysis.intent,
        detectedLanguage: analysis.language,
        replyText,
        mode: responseSource === 'HUMAN' ? 'HUMAN' : 'AI',
        escalated: responseSource === 'HUMAN',
        source: responseSource,
      };
    } catch (error) {
      logger.error('Error executing message pipeline', error);
      throw error;
    }
  }
}

export const messagePipeline = new MessagePipeline();
