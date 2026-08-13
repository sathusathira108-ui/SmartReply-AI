import axios from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { ParsedIncomingMessage } from '../types';

export class WhatsAppService {
  /**
   * Verify WhatsApp Webhook Challenge during setup from Meta Dashboard
   */
  public verifyWebhook(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === env.WHATSAPP_VERIFY_TOKEN) {
      logger.info('Meta WhatsApp webhook verification successful.');
      return challenge;
    }
    logger.warn('Meta WhatsApp webhook verification failed: Token mismatch.');
    return null;
  }

  /**
   * Extract incoming message details safely from Meta webhook payload
   */
  public extractIncomingMessage(payload: any): ParsedIncomingMessage | null {
    try {
      const entry = payload.entry?.[0];
      const change = entry?.changes?.[0];
      const value = change?.value;

      if (!value) {
        logger.debug('extractIncomingMessage: No value in payload');
        return null;
      }

      if (!value.messages || value.messages.length === 0) {
        logger.debug('extractIncomingMessage: No messages array or empty messages');
        return null; // Not a message event (could be a status update event)
      }

      const message = value.messages[0];
      const contact = value.contacts?.[0];

      const customerPhone = message.from;
      const customerName = contact?.profile?.name || customerPhone;
      const whatsappMessageId = message.id;
      const messageType = message.type || 'text';
      const timestamp = parseInt(message.timestamp || `${Math.floor(Date.now() / 1000)}`, 10);

      let text = '';
      if (messageType === 'text') {
        text = message.text?.body || '';
      } else if (messageType === 'button') {
        text = message.button?.text || message.button?.payload || '';
      } else if (messageType === 'interactive') {
        text = message.interactive?.button_reply?.title || message.interactive?.list_reply?.title || '';
      } else {
        text = `[${messageType.toUpperCase()} message received]`;
      }

      logger.info(`✅ extractIncomingMessage SUCCESS: phone=${customerPhone}, name=${customerName}, msgId=${whatsappMessageId}, type=${messageType}, text="${text}"`);

      return {
        customerPhone,
        customerName,
        whatsappMessageId,
        messageType: ['text', 'image', 'location', 'document'].includes(messageType) ? messageType : 'other',
        text,
        timestamp,
      };
    } catch (error) {
      logger.error('Failed to extract WhatsApp incoming message from payload', error);
      return null;
    }
  }

  /**
   * Extract delivery status updates from Meta webhook payload
   */
  public extractStatusUpdate(payload: any): { whatsappMessageId: string; status: string } | null {
    try {
      const entry = payload.entry?.[0];
      const change = entry?.changes?.[0];
      const value = change?.value;

      if (value?.statuses && value.statuses.length > 0) {
        const statusObj = value.statuses[0];
        const whatsappMessageId = statusObj.id;
        const rawStatus = statusObj.status; // sent, delivered, read, failed

        let status = 'SENT';
        if (rawStatus === 'delivered') status = 'DELIVERED';
        if (rawStatus === 'read') status = 'READ';
        if (rawStatus === 'failed') status = 'FAILED';

        return { whatsappMessageId, status };
      }
      return null;
    } catch (error) {
      logger.error('Failed to extract status update from Meta payload', error);
      return null;
    }
  }

  /**
   * Send text message via official Meta WhatsApp Business Cloud API
   */
  public async sendTextMessage(toPhone: string, text: string): Promise<string | null> {
    const graphApiVersion = 'v25.0';
    const token = (env.WHATSAPP_ACCESS_TOKEN || '').trim();
    const phoneNumberId = (env.WHATSAPP_PHONE_NUMBER_ID || '').trim();

    if (!token || !phoneNumberId) {
      logger.warn('⚠️ WhatsApp API keys not configured. Simulating outgoing WhatsApp message dispatch.');
      return `sim_wamid_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    }

    const cleanPhone = toPhone.replace(/[^\d]/g, '');
    const url = `https://graph.facebook.com/${graphApiVersion}/${phoneNumberId}/messages`;

    try {
      logger.info(`📤 Sending WhatsApp message to ${cleanPhone} via ${url}`);
      logger.info(`   Graph API version: ${graphApiVersion}`);
      logger.info(`   Phone Number ID: ${phoneNumberId}`);
      logger.info(`   Token configured: ${token ? 'YES' : 'NO'}`);
      logger.info(`   Token length: ${token.length}`);
      logger.info(`   Message text (first 80 chars): "${text.substring(0, 80)}..."`);

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: cleanPhone,
          type: 'text',
          text: { preview_url: false, body: text },
        },
        {
          headers,
          timeout: 10000,
        }
      );

      const wamid = response.data?.messages?.[0]?.id;
      logger.info(`✅ WhatsApp message sent successfully. WAMID: ${wamid}`);
      logger.info(`   HTTP Status: ${response.status}`);
      return wamid || null;
    } catch (error: any) {
      logger.error('❌ Failed to send WhatsApp message via Meta Cloud API');
      const errorStatus = error.response?.status;
      const errorData = error.response?.data;
      logger.error(`   HTTP Status: ${errorStatus || 'N/A'}`);
      logger.error(`   Error Message: ${error.message}`);
      if (errorData) {
        logger.error(`   Error Body: ${JSON.stringify(errorData, null, 2)}`);
      }
      return null;
    }
  }

  /**
   * Mark customer message as read on WhatsApp
   */
  public async markMessageAsRead(whatsappMessageId: string): Promise<boolean> {
    const graphApiVersion = 'v25.0';
    const token = (env.WHATSAPP_ACCESS_TOKEN || '').trim();
    const phoneNumberId = (env.WHATSAPP_PHONE_NUMBER_ID || '').trim();

    if (!token || !phoneNumberId || !whatsappMessageId) {
      return false;
    }

    const url = `https://graph.facebook.com/${graphApiVersion}/${phoneNumberId}/messages`;
    try {
      await axios.post(
        url,
        {
          messaging_product: 'whatsapp',
          status: 'read',
          message_id: whatsappMessageId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000,
        }
      );
      return true;
    } catch (error) {
      return false;
    }
  }
}

export const whatsappService = new WhatsAppService();
