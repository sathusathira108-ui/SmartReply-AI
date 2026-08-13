import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting SmartReply AI database seeding...');

  // Clean up existing records
  await prisma.escalation.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.knowledgeBase.deleteMany();

  // Create Admin & Agent Users
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const agentPassword = await bcrypt.hash('Agent123!', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@smartreply.ai',
      password: adminPassword,
      name: 'Sarah Connor (Lead Admin)',
      role: 'ADMIN',
    },
  });

  const agent = await prisma.user.create({
    data: {
      email: 'agent@smartreply.ai',
      password: agentPassword,
      name: 'John Doe (Support Agent)',
      role: 'AGENT',
    },
  });

  console.log('✅ Users created:', admin.email, agent.email);

  // Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Kasun Perera',
      phone: '+94771234567',
      language: 'en',
      totalConversations: 3,
      status: 'ACTIVE',
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Anjali Sharma',
      phone: '+94719876543',
      language: 'en',
      totalConversations: 1,
      status: 'VIP',
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: 'Saman Kumara',
      phone: '+94755551234',
      language: 'si',
      totalConversations: 2,
      status: 'ACTIVE',
    },
  });

  console.log('✅ Customers created');

  // Create Sample Orders
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD1025',
      customerId: customer1.id,
      status: 'OUT_FOR_DELIVERY',
      total: 149.99,
      items: '1x SmartReply Pro Headset, 1x Wireless Mouse',
      shippingAddress: '42 Main Street, Colombo 03, Sri Lanka',
      estimatedDelivery: 'Today by 5:00 PM',
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD1026',
      customerId: customer2.id,
      status: 'SHIPPED',
      total: 299.50,
      items: '1x Ergonomic Desk Chair',
      shippingAddress: '15 Park Road, Kandy, Sri Lanka',
      estimatedDelivery: 'Tomorrow, August 13',
    },
  });

  const order3 = await prisma.order.create({
    data: {
      orderNumber: 'ORD1027',
      customerId: customer3.id,
      status: 'PROCESSING',
      total: 89.00,
      items: '2x Bluetooth Earbuds',
      shippingAddress: '88 Galle Road, Matara, Sri Lanka',
      estimatedDelivery: 'August 14, 2026',
    },
  });

  console.log('✅ Orders created:', order1.orderNumber, order2.orderNumber, order3.orderNumber);

  // Create FAQs
  await prisma.fAQ.createMany({
    data: [
      {
        question: 'What are your business opening hours?',
        answer: 'Our customer support team and store are open Monday to Friday from 8:30 AM to 6:00 PM, and Saturday from 9:00 AM to 1:00 PM (GMT+5:30).',
        category: 'Business Info',
        isActive: true,
      },
      {
        question: 'What payment methods do you accept?',
        answer: 'We accept Credit/Debit cards (Visa, MasterCard), Bank Transfer, and Cash on Delivery (COD) for island-wide deliveries.',
        category: 'Payments',
        isActive: true,
      },
      {
        question: 'What is your return policy?',
        answer: 'We offer a 14-day hassle-free return policy for unopened items in original packaging. Refunds are processed within 3-5 business days upon receiving the returned item.',
        category: 'Returns',
        isActive: true,
      },
      {
        question: 'How long does delivery take?',
        answer: 'Standard islandwide delivery takes 1 to 3 business days. Express same-day delivery is available in Colombo metro area for orders placed before 11:00 AM.',
        category: 'Delivery',
        isActive: true,
      },
    ],
  });

  console.log('✅ FAQs created');

  // Create Knowledge Base entries
  await prisma.knowledgeBase.createMany({
    data: [
      {
        title: 'Complete Return & Refund Guidelines',
        content: `SmartReply AI E-Commerce Return & Refund Policy:
1. Eligibility: Products must be returned within 14 days of receipt.
2. Condition: Unused, in original manufacturer packaging with all serial numbers intact.
3. Non-refundable items: Software licenses, customized items, clearance items.
4. Process: Customer contacts WhatsApp support -> System generates Return Authorization Code -> Courier pickup arranged within 48h.
5. Refund Timeline: Bank Transfer (2-3 days), Credit Card (5-7 business days).`,
        category: 'Policy',
        isActive: true,
      },
      {
        title: 'Warranty Policy & Repair Service',
        content: `SmartReply AI Official Product Warranty:
All hardware devices come with a standard 1-year manufacturer warranty.
Warranty covers manufacturing defects, battery issues, and hardware failure.
Does NOT cover liquid damage, accidental drops, or unauthorized modifications.
For repair claims, customers need to provide Order Number or Receipt photo.`,
        category: 'Warranty',
        isActive: true,
      },
      {
        title: 'Islandwide Express Shipping Rates & Delivery Slots',
        content: `Shipping Rates & Info:
- Colombo 1-15: Standard Rs. 350 / Express Rs. 650 (Same day if ordered before 11 AM).
- Outstation / Islandwide: Standard Rs. 500 (1-3 business days via Courier Service).
- Free Shipping: Orders over Rs. 15,000 qualify for free standard shipping.
- Real-time tracking: Customers can inquire on WhatsApp using their ORD number.`,
        category: 'Shipping',
        isActive: true,
      },
    ],
  });

  console.log('✅ Knowledge Base entries created');

  // Create Demo Conversations & Messages
  const conv1 = await prisma.conversation.create({
    data: {
      customerId: customer1.id,
      status: 'OPEN',
      mode: 'AI',
      detectedLanguage: 'en',
      lastIntent: 'ORDER_TRACKING',
      messages: {
        create: [
          {
            senderType: 'CUSTOMER',
            content: 'Hi, where is my order ORD1025?',
            whatsappMessageId: 'wamid.HBgLOTE3NzEyMzQ1NjcVAgASGBQzQTFFMEEz',
            status: 'READ',
          },
          {
            senderType: 'AI',
            content: 'Hello Kasun! Your order ORD1025 is currently out for delivery and is estimated to arrive today by 5:00 PM at 42 Main Street, Colombo 03.',
            whatsappMessageId: 'wamid.HBgLOTE3NzEyMzQ1NjcVAgASGBQzQTFFMEE0',
            status: 'DELIVERED',
          },
        ],
      },
    },
  });

  const conv2 = await prisma.conversation.create({
    data: {
      customerId: customer2.id,
      status: 'ASSIGNED',
      mode: 'HUMAN',
      detectedLanguage: 'en',
      lastIntent: 'HUMAN_AGENT',
      assignedUserId: agent.id,
      messages: {
        create: [
          {
            senderType: 'CUSTOMER',
            content: 'I need to speak to a real person about a damaged package.',
            whatsappMessageId: 'wamid.HBgLOTE3MTk4NzY1NDMVAgASGBQzQTFFMEE1',
            status: 'READ',
          },
          {
            senderType: 'SYSTEM',
            content: 'Conversation escalated to human support agent.',
            status: 'DELIVERED',
          },
          {
            senderType: 'AGENT',
            content: 'Hi Anjali! I am John from support. I am so sorry to hear that. Could you send me a quick photo of the damaged box?',
            status: 'DELIVERED',
          },
        ],
      },
    },
  });

  // Create Escalation for Conv 2
  await prisma.escalation.create({
    data: {
      conversationId: conv2.id,
      customerId: customer2.id,
      reason: 'Customer explicitly requested human agent regarding damaged package.',
      priority: 'HIGH',
      status: 'ASSIGNED',
      assignedUserId: agent.id,
    },
  });

  console.log('✅ Conversations & Escalations seeded');
  console.log('🌱 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
