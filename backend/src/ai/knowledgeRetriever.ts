import { prisma } from '../config/db';
import { logger } from '../utils/logger';

export interface RetrievedKnowledge {
  faqs: Array<{ question: string; answer: string; category: string }>;
  articles: Array<{ title: string; content: string; category: string }>;
  contextSummary: string;
}

export const retrieveKnowledge = async (queryText: string): Promise<RetrievedKnowledge> => {
  try {
    const terms = queryText
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const activeFaqs = await prisma.fAQ.findMany({
      where: { isActive: true },
    });

    const activeArticles = await prisma.knowledgeBase.findMany({
      where: { isActive: true },
    });

    // Score FAQs by matching query terms
    const matchedFaqs = activeFaqs
      .map((faq) => {
        const textToSearch = `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase();
        let score = 0;
        for (const term of terms) {
          if (textToSearch.includes(term)) score += 1;
        }
        return { faq, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.faq);

    // Score KnowledgeBase articles
    const matchedArticles = activeArticles
      .map((art) => {
        const textToSearch = `${art.title} ${art.content} ${art.category}`.toLowerCase();
        let score = 0;
        for (const term of terms) {
          if (textToSearch.includes(term)) score += 1;
        }
        return { art, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.art);

    // Take top matching FAQs (up to 3) and Articles (up to 2)
    const selectedFaqs = matchedFaqs.slice(0, 3);
    const selectedArticles = matchedArticles.slice(0, 2);

    let summaryParts: string[] = [];

    if (selectedFaqs.length > 0) {
      summaryParts.push('RELEVANT FAQs:\n' + selectedFaqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n'));
    }

    if (selectedArticles.length > 0) {
      summaryParts.push(
        'RELEVANT KNOWLEDGE BASE ARTICLES:\n' +
          selectedArticles.map((a) => `[${a.title}]:\n${a.content}`).join('\n\n')
      );
    }

    return {
      faqs: selectedFaqs,
      articles: selectedArticles,
      contextSummary: summaryParts.join('\n\n---\n\n'),
    };
  } catch (error) {
    logger.error('Failed to retrieve knowledge from database', error);
    return { faqs: [], articles: [], contextSummary: '' };
  }
};
