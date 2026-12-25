import { Prisma, PrismaClient } from '@prisma/client';
import Database from 'better-sqlite3';
import { resolve } from 'path';
import { validateEnvironment } from '../src/config/env';

const prisma = new PrismaClient();
const sqlitePath = resolve(__dirname, 'dev.db');
const dateColumns = ['createdAt', 'updatedAt', 'lastContact'];

function readRows<T>(source: Database.Database, table: string): T[] {
  return source
    .prepare(`SELECT * FROM "${table}" ORDER BY rowid`)
    .all()
    .map((row) => {
      const record = row as Record<string, unknown>;
      for (const column of dateColumns) {
        const value = record[column];
        if (typeof value === 'string' || typeof value === 'number') {
          const date = new Date(value);
          if (Number.isNaN(date.getTime())) {
            throw new Error(`Invalid ${column} timestamp in SQLite table ${table}.`);
          }
          record[column] = date;
        }
      }
      return record as T;
    });
}

async function main() {
  validateEnvironment();

  const source = new Database(sqlitePath, { readonly: true, fileMustExist: true });
  source.pragma('query_only = ON');

  try {
    const data = {
      users: readRows<Prisma.UserCreateManyInput>(source, 'User'),
      customers: readRows<Prisma.CustomerCreateManyInput>(source, 'Customer'),
      conversations: readRows<Prisma.ConversationCreateManyInput>(source, 'Conversation'),
      messages: readRows<Prisma.MessageCreateManyInput>(source, 'Message'),
      faqs: readRows<Prisma.FAQCreateManyInput>(source, 'FAQ'),
      knowledgeBase: readRows<Prisma.KnowledgeBaseCreateManyInput>(source, 'KnowledgeBase'),
      orders: readRows<Prisma.OrderCreateManyInput>(source, 'Order'),
      escalations: readRows<Prisma.EscalationCreateManyInput>(source, 'Escalation'),
    };

    const sourceCount = Object.values(data).reduce((total, rows) => total + rows.length, 0);
    if (sourceCount === 0) {
      console.log('The SQLite backup contains no rows; nothing to import.');
      return;
    }

    await prisma.$transaction(async (transaction) => {
      const targetCounts = await Promise.all([
        transaction.user.count(),
        transaction.customer.count(),
        transaction.conversation.count(),
        transaction.message.count(),
        transaction.fAQ.count(),
        transaction.knowledgeBase.count(),
        transaction.order.count(),
        transaction.escalation.count(),
      ]);

      if (targetCounts.some((count) => count !== 0)) {
        throw new Error(
          'Neon contains existing application records. Import stopped without changing either database.'
        );
      }

      if (data.users.length) await transaction.user.createMany({ data: data.users });
      if (data.customers.length) await transaction.customer.createMany({ data: data.customers });
      if (data.conversations.length) {
        await transaction.conversation.createMany({ data: data.conversations });
      }
      if (data.messages.length) await transaction.message.createMany({ data: data.messages });
      if (data.faqs.length) await transaction.fAQ.createMany({ data: data.faqs });
      if (data.knowledgeBase.length) {
        await transaction.knowledgeBase.createMany({ data: data.knowledgeBase });
      }
      if (data.orders.length) await transaction.order.createMany({ data: data.orders });
      if (data.escalations.length) {
        await transaction.escalation.createMany({ data: data.escalations });
      }
    });

    console.log(`Imported ${sourceCount} records from the read-only SQLite backup.`);
    console.log('SQLite source file was not modified.');
  } finally {
    source.close();
  }
}

main()
  .catch((error) => {
    console.error('SQLite import failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
