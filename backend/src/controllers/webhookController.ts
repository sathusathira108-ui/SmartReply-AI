import { Request, Response } from 'express';
import { whatsappService } from '../services/whatsappService';
import { messagePipeline } from '../services/messagePipeline';
import { prisma } from '../config/db';
import { emitEvent } from '../services/socketService';
import { logger } from '../utils/logger';

export const verifyWebhook = (req: Request, res: Response) => {
  const mode = req.query['hub.mode'] as string;
  const token = req.query['hub.verify_token'] as string;
  const challenge = req.query['hub.challenge'] as string;

  const challengeRes = whatsappService.verifyWebhook(mode, token, challenge);
  if (challengeRes) {
    return res.status(200).send(challengeRes);
  }
  return res.status(403).json({ error: 'Webhook verification failed.' });
};

export const handleIncomingWebhook = async (req: Request, res: Response) => {
  // Always return 200 OK fast to Meta to avoid webhook disable
  res.status(200).send('EVENT_RECEIVED');

  try {
    const payload = req.body;
    logger.info('📥 Webhook received from Meta');
    logger.debug(`Webhook payload: ${JSON.stringify(payload, null, 2)}`);

    // Check if status update
    const statusUpdate = whatsappService.extractStatusUpdate(payload);
    if (statusUpdate) {
      const { whatsappMessageId, status } = statusUpdate;
      logger.info(`📊 Status update: ${whatsappMessageId} -> ${status}`);
      await prisma.message.updateMany({
        where: { whatsappMessageId },
        data: { status },
      });
      emitEvent('message:updated', { whatsappMessageId, status });
      return;
    }

    // Check if incoming message
    const parsedMsg = whatsappService.extractIncomingMessage(payload);
    if (!parsedMsg) {
      logger.info('⚠️ Webhook contained status/other event, not a customer message. Safely ignored.');
      return;
    }

    logger.info(`📱 Incoming message from ${parsedMsg.customerPhone}: "${parsedMsg.text}"`);
    logger.info(`   Message ID: ${parsedMsg.whatsappMessageId}, Type: ${parsedMsg.messageType}, Name: ${parsedMsg.customerName}`);

    // Execute core message pipeline asynchronously
    const result = await messagePipeline.processIncomingMessage(parsedMsg);
    if (result.replyText) {
      logger.info(`✅ Pipeline completed. AI Response: "${result.replyText.substring(0, 60)}..."`);
    } else {
      logger.info(`⚠️ Pipeline completed but no replyText returned (mode: ${result.mode})`);
    }
  } catch (error) {
    logger.error('Error handling Meta WhatsApp webhook', error);
  }
};
