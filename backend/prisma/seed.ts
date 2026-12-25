import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { validateEnvironment } from '../src/config/env';

const prisma = new PrismaClient();

async function main() {
  validateEnvironment();
  console.log('Starting SmartReply AI database seeding...');

  const [adminPassword, agentPassword] = await Promise.all([
    bcrypt.hash('Admin123!', 10),
    bcrypt.hash('Agent123!', 10),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@smartreply.ai' },
    create: {
      email: 'admin@smartreply.ai',
      password: adminPassword,
      name: 'Sarah Connor (Lead Admin)',
      role: 'ADMIN',
    },
    update: {},
  });

  const agent = await prisma.user.upsert({
    where: { email: 'agent@smartreply.ai' },
    create: {
      email: 'agent@smartreply.ai',
      password: agentPassword,
      name: 'John Doe (Support Agent)',
      role: 'AGENT',
    },
    update: {},
  });

  const customer1 = await prisma.customer.upsert({
    where: { phone: '+94771234567' },
    create: {
      name: 'Kasun Perera',
      phone: '+94771234567',
      language: 'en',
      totalConversations: 3,
      status: 'ACTIVE',
    },
    update: {},
  });

  const customer2 = await prisma.customer.upsert({
    where: { phone: '+94719876543' },
    create: {
      name: 'Anjali Sharma',
      phone: '+94719876543',
      language: 'en',
      totalConversations: 1,
      status: 'VIP',
    },
    update: {},
  });

  const customer3 = await prisma.customer.upsert({
    where: { phone: '+94755551234' },
    create: {
      name: 'Saman Kumara',
      phone: '+94755551234',
      language: 'si',
      totalConversations: 2,
      status: 'ACTIVE',
    },
    update: {},
  });

  const orders = [
    {
      orderNumber: 'ORD1025',
      customerId: customer1.id,
      status: 'OUT_FOR_DELIVERY',
      total: 149.99,
      items: '1x SmartReply Pro Headset, 1x Wireless Mouse',
      shippingAddress: '42 Main Street, Colombo 03, Sri Lanka',
      estimatedDelivery: 'Today by 5:00 PM',
    },
    {
      orderNumber: 'ORD1026',
      customerId: customer2.id,
      status: 'SHIPPED',
      total: 299.5,
      items: '1x Ergonomic Desk Chair',
      shippingAddress: '15 Park Road, Kandy, Sri Lanka',
      estimatedDelivery: 'Tomorrow, August 13',
    },
    {
      orderNumber: 'ORD1027',
      customerId: customer3.id,
      status: 'PROCESSING',
      total: 89,
      items: '2x Bluetooth Earbuds',
      shippingAddress: '88 Galle Road, Matara, Sri Lanka',
      estimatedDelivery: 'August 14, 2026',
    },
  ];

  for (const order of orders) {
    await prisma.order.upsert({
      where: { orderNumber: order.orderNumber },
      create: order,
      update: {},
    });
  }

  const faqs = [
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
  ];

  for (const faq of faqs) {
    const existing = await prisma.fAQ.findFirst({ where: { question: faq.question } });
    if (!existing) {
      await prisma.fAQ.create({ data: faq });
    }
  }

  const knowledgeEntries = [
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
  ];

  for (const entry of knowledgeEntries) {
    const existing = await prisma.knowledgeBase.findFirst({ where: { title: entry.title } });
    if (!existing) {
      await prisma.knowledgeBase.create({ data: entry });
    }
  }

  let conversation1 = await prisma.conversation.findFirst({
    where: {
      customerId: customer1.id,
      messages: { some: { content: 'Hi, where is my order ORD1025?' } },
    },
  });

  if (!conversation1) {
    conversation1 = await prisma.conversation.create({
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
  }

  let conversation2 = await prisma.conversation.findFirst({
    where: {
      customerId: customer2.id,
      messages: { some: { content: 'I need to speak to a real person about a damaged package.' } },
    },
  });

  if (!conversation2) {
    conversation2 = await prisma.conversation.create({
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
  }

  const escalationReason =
    'Customer explicitly requested human agent regarding damaged package.';
  const existingEscalation = await prisma.escalation.findFirst({
    where: { conversationId: conversation2.id, reason: escalationReason },
  });

  if (!existingEscalation) {
    await prisma.escalation.create({
      data: {
        conversationId: conversation2.id,
        customerId: customer2.id,
        reason: escalationReason,
        priority: 'HIGH',
        status: 'ASSIGNED',
        assignedUserId: agent.id,
      },
    });
  }

  console.log(`Seed complete. Admin account: ${admin.email}; agent account: ${agent.email}.`);
}

main()
  .catch((error) => {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
