import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getCustomers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({
      include: {
        _count: { select: { conversations: true, orders: true } },
      },
      orderBy: { lastContact: 'desc' },
    });
    return res.json({ customers });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch customers' });
  }
};

export const getCustomerById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  try {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        conversations: { orderBy: { updatedAt: 'desc' } },
        orders: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    return res.json({ customer });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch customer details' });
  }
};
