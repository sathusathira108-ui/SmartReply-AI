import { Response } from 'express';
import { prisma } from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getKnowledgeEntries = async (req: AuthenticatedRequest, res: Response) => {
  const { category, search } = req.query;

  try {
    const where: any = {};
    if (category && typeof category === 'string') {
      where.category = category;
    }
    if (search && typeof search === 'string') {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    const entries = await prisma.knowledgeBase.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    return res.json({ entries });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch knowledge base entries' });
  }
};

export const createKnowledgeEntry = async (req: AuthenticatedRequest, res: Response) => {
  const { title, content, category, isActive } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  try {
    const entry = await prisma.knowledgeBase.create({
      data: {
        title,
        content,
        category: category || 'General',
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    return res.status(201).json({ entry });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create knowledge base entry' });
  }
};

export const updateKnowledgeEntry = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { title, content, category, isActive } = req.body;

  try {
    const entry = await prisma.knowledgeBase.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(content ? { content } : {}),
        ...(category ? { category } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });

    return res.json({ entry });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update knowledge base entry' });
  }
};

export const deleteKnowledgeEntry = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  try {
    await prisma.knowledgeBase.delete({ where: { id } });
    return res.json({ message: 'Knowledge base entry deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete knowledge base entry' });
  }
};
