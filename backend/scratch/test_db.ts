import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function testDb() {
  console.log('Testing PostgreSQL connection...');
  try {
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log('PostgreSQL query successful! Result:', result);
  } catch (error: any) {
    console.error('PostgreSQL connection failed:', error.message || error);
  } finally {
    await prisma.$disconnect();
  }
}

testDb();
