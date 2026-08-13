import dotenv from 'dotenv';
import path from 'path';
import { PrismaClient } from '@prisma/client';

// Load environment variables from backend .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing PostgreSQL Connection...\n');

    // Test basic query
    const result = await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Database Connection: SUCCESS');
    console.log('   Query Result:', result);

    // Check for required tables
    const tables = [
      'User',
      'Customer',
      'Conversation',
      'Message',
      'FAQ',
      'KnowledgeBase',
      'Order',
      'Escalation',
    ];

    console.log('\n🔍 Checking Required Tables...\n');

    for (const table of tables) {
      try {
        let count = 0;
        switch (table) {
          case 'User':
            count = await prisma.user.count();
            break;
          case 'Customer':
            count = await prisma.customer.count();
            break;
          case 'Conversation':
            count = await prisma.conversation.count();
            break;
          case 'Message':
            count = await prisma.message.count();
            break;
          case 'FAQ':
            count = await prisma.fAQ.count();
            break;
          case 'KnowledgeBase':
            count = await prisma.knowledgeBase.count();
            break;
          case 'Order':
            count = await prisma.order.count();
            break;
          case 'Escalation':
            count = await prisma.escalation.count();
            break;
        }
        console.log(`✅ ${table.padEnd(20)} - ${count} records`);
      } catch (error: any) {
        console.log(`❌ ${table.padEnd(20)} - ERROR: ${error.message}`);
      }
    }

    console.log('\n✅ Database Status: CONNECTED');
  } catch (error: any) {
    console.log('❌ Database Connection Failed:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();
