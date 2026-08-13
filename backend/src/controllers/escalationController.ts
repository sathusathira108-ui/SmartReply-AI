import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { emitEvent } from '../services/socketService';

export const getEscalations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const escalations = await prisma.escalation.findMany({
      include: {
        customer: true,
        conversation: true,
        assignedUser: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ escalations });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch escalations' });
  }
};

export const updateEscalationStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, assignedUserId, priority } = req.body;

  try {
    const escalation = await prisma.escalation.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(assignedUserId ? { assignedUserId } : {}),
      },
      include: {
        customer: true,
        conversation: true,
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    emitEvent('escalation:updated', escalation);

    return res.json({ escalation });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update escalation' });
  }
};
