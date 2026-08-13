import { PrismaClient } from '@prisma/client';

async function testConnection() {
  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ DATABASE CONNECTION: SUCCESS');
    process.exit(0);
  } catch (error: any) {
    console.log('❌ DATABASE CONNECTION: FAILED');
    console.log('Error:', error.message.split('\n')[0]);
    process.exit(1);
  }
}

testConnection();
