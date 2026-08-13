import { Request, Response } from 'express';
import { messagePipeline } from '../services/messagePipeline';
import { ParsedIncomingMessage } from '../types';
import { logger } from '../utils/logger';

export const simulateMessage = async (req: Request, res: Response) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Development Simulator is disabled in production.' });
  }

  const { customerPhone, customerName, text } = req.body;

  if (!customerPhone || !text) {
    return res.status(400).json({ error: 'customerPhone and text are required.' });
  }

  try {
    const simMessageId = `sim_wamid_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const parsed: ParsedIncomingMessage = {
      customerPhone,
      customerName: customerName || 'Simulated Customer',
      whatsappMessageId: simMessageId,
      messageType: 'text',
      text,
      timestamp: Math.floor(Date.now() / 1000),
    };

    logger.info(`DEV SIMULATOR: Processing message from ${customerPhone}: "${text}"`);
    const result = await messagePipeline.processIncomingMessage(parsed);

    return res.json({
      message: 'Simulated message processed successfully through production pipeline.',
      simulationId: simMessageId,
      result,
    });
  } catch (error: any) {
    logger.error('DEV SIMULATOR: Error processing simulated message', error);
    return res.status(500).json({ error: error.message || 'Failed to simulate message processing' });
  }
};
