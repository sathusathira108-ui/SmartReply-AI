import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getOrders = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch order details' });
  }
};

export const createOrder = async (req: AuthenticatedRequest, res: Response) => {
  const { customerId, orderNumber, status, total, items, shippingAddress, estimatedDelivery } = req.body;

  if (!customerId || !orderNumber || !total || !items) {
    return res.status(400).json({ error: 'customerId, orderNumber, total, and items are required.' });
  }

  try {
    const order = await prisma.order.create({
      data: {
        orderNumber: orderNumber.toUpperCase(),
        customerId,
        status: status || 'PROCESSING',
        total: parseFloat(total),
        items,
        shippingAddress,
        estimatedDelivery,
      },
    });

    return res.status(201).json({ order });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Order number already exists.' });
    }
    return res.status(500).json({ error: 'Failed to create order' });
  }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, estimatedDelivery } = req.body;

  try {
    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(estimatedDelivery ? { estimatedDelivery } : {}),
      },
    });

    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update order status' });
  }
};
