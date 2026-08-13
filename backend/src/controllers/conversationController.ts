import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { whatsappService } from '../services/whatsappService';
import { emitEvent } from '../services/socketService';
import { logger } from '../utils/logger';

export const getConversations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const conversations = await prisma.conversation.findMany({
      include: {
        customer: true,
        assignedUser: { select: { id: true, name: true, email: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return res.json({ conversations });
  } catch (error) {
    logger.error('Failed to get conversations', error);
    return res.status(500).json({ error: 'Failed to retrieve conversations' });
  }
};

export const getConversationById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        customer: {
          include: {
            orders: { orderBy: { createdAt: 'desc' }, take: 5 },
          },
        },
        assignedUser: { select: { id: true, name: true, email: true } },
        escalations: { orderBy: { createdAt: 'desc' } },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    return res.json({ conversation });
  } catch (error) {
    logger.error(`Failed to get conversation ${id}`, error);
    return res.status(500).json({ error: 'Failed to retrieve conversation details' });
  }
};

export const humanTakeover = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  try {
    const conversation = await prisma.conversation.update({
      where: { id },
      data: {
        mode: 'HUMAN',
        status: 'ASSIGNED',
        ...(userId ? { assignedUserId: userId } : {}),
      },
      include: { customer: true },
    });

    // Post system message
    const sysMsg = await prisma.message.create({
      data: {
        conversationId: id,
        senderType: 'SYSTEM',
        content: `Human agent takeover enabled by ${req.user?.email || 'admin'}. AI auto-reply disabled.`,
        status: 'DELIVERED',
      },
    });

    emitEvent('message:new', sysMsg);
    emitEvent('conversation:updated', conversation);

    return res.json({
      message: 'Human takeover activated successfully.',
      conversation,
    });
  } catch (error) {
    logger.error(`Failed human takeover for conversation ${id}`, error);
    return res.status(500).json({ error: 'Failed to enable human takeover' });
  }
};

export const enableAI = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const conversation = await prisma.conversation.update({
      where: { id },
      data: {
        mode: 'AI',
        status: 'OPEN',
      },
      include: { customer: true },
    });

    const sysMsg = await prisma.message.create({
      data: {
        conversationId: id,
        senderType: 'SYSTEM',
        content: 'AI auto-reply re-enabled.',
        status: 'DELIVERED',
      },
    });

    emitEvent('message:new', sysMsg);
    emitEvent('conversation:updated', conversation);

    return res.json({
      message: 'AI mode re-enabled successfully.',
      conversation,
    });
  } catch (error) {
    logger.error(`Failed to enable AI mode for conversation ${id}`, error);
    return res.status(500).json({ error: 'Failed to re-enable AI mode' });
  }
};

export const replyAsAgent = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Reply content cannot be empty.' });
  }

  try {
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: { customer: true },
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    // Send reply via Meta WhatsApp API
    const wamid = await whatsappService.sendTextMessage(conversation.customer.phone, content);

    // Save AGENT message in database
    const agentMsg = await prisma.message.create({
      data: {
        conversationId: id,
        senderType: 'AGENT',
        content,
        whatsappMessageId: wamid || undefined,
        status: wamid ? 'SENT' : 'DELIVERED',
      },
    });

    // Update conversation timestamp
    const updatedConv = await prisma.conversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });

    emitEvent('message:new', agentMsg);
    emitEvent('conversation:updated', { ...updatedConv, lastMessage: content });

    return res.json({
      message: 'Agent response dispatched successfully.',
      agentMessage: agentMsg,
    });
  } catch (error) {
    logger.error(`Failed to send agent reply for conversation ${id}`, error);
    return res.status(500).json({ error: 'Failed to dispatch agent reply' });
  }
};
