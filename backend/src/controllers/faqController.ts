import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getFaqs = async (req: AuthenticatedRequest, res: Response) => {
  const { category, search } = req.query;

  try {
    const where: any = {};
    if (category && typeof category === 'string') {
      where.category = category;
    }
    if (search && typeof search === 'string') {
      where.OR = [
        { question: { contains: search } },
        { answer: { contains: search } },
      ];
    }

    const faqs = await prisma.fAQ.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return res.json({ faqs });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch FAQs' });
  }
};

export const createFaq = async (req: AuthenticatedRequest, res: Response) => {
  const { question, answer, category, isActive } = req.body;

  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer are required.' });
  }

  try {
    const faq = await prisma.fAQ.create({
      data: {
        question,
        answer,
        category: category || 'General',
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    return res.status(201).json({ faq });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create FAQ' });
  }
};

export const updateFaq = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { question, answer, category, isActive } = req.body;

  try {
    const faq = await prisma.fAQ.update({
      where: { id },
      data: {
        ...(question ? { question } : {}),
        ...(answer ? { answer } : {}),
        ...(category ? { category } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });

    return res.json({ faq });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update FAQ' });
  }
};

export const deleteFaq = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    await prisma.fAQ.delete({ where: { id } });
    return res.json({ message: 'FAQ deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete FAQ' });
  }
};
