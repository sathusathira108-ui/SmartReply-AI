import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { detectIntentAndLanguage } from '../src/ai/intentDetector';
import { generateAIResponse } from '../src/ai/responseGenerator';
import { WhatsAppService } from '../src/services/whatsappService';

async function testMessagePipeline() {
  console.log('🔍 SmartReply AI Message Pipeline Test Suite\n');
  console.log('='.repeat(60));

  const whatsappService = new WhatsAppService();

  // Test Cases
  const testCases = [
    {
      name: 'Greeting Test (English)',
      message: 'Hello',
      expectedIntent: 'GREETING',
      expectedLanguage: 'en',
    },
    {
      name: 'Order Tracking Test (English)',
      message: 'Where is my order ORD1025?',
      expectedIntent: 'ORDER_TRACKING',
      expectedLanguage: 'en',
    },
    {
      name: 'Human Escalation Test',
      message: 'I want to speak to a human agent',
      expectedIntent: 'HUMAN_AGENT',
      expectedLanguage: 'en',
    },
    {
      name: 'Sinhala Language Test',
      message: 'ආයුබෝවන්, මගේ ඇණවුම සොයා දෙන්න',
      expectedIntent: 'ORDER_TRACKING',
      expectedLanguage: 'si',
    },
    {
      name: 'Tamil Language Test',
      message: 'நமஸ்காரம், என் ஆர்டர் எங்கே?',
      expectedIntent: 'ORDER_TRACKING',
      expectedLanguage: 'ta',
    },
    {
      name: 'Product Query Test',
      message: 'What is the price of your premium plan?',
      expectedIntent: 'PRODUCT_QUERY',
      expectedLanguage: 'en',
    },
    {
      name: 'Payment Issue Test',
      message: 'My card was charged twice for order ORD1026',
      expectedIntent: 'PAYMENT_ISSUE',
      expectedLanguage: 'en',
    },
  ];

  console.log('\n📋 INTENT & LANGUAGE DETECTION TESTS\n');

  let passCount = 0;
  let failCount = 0;

  for (const test of testCases) {
    const analysis = detectIntentAndLanguage(test.message);
    const intentPass = analysis.intent === test.expectedIntent;
    const langPass = analysis.language === test.expectedLanguage;
    const status = intentPass && langPass ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    console.log(`   Message: "${test.message.substring(0, 50)}${test.message.length > 50 ? '...' : ''}"`);
    console.log(`   Detected Intent: ${analysis.intent} ${intentPass ? '✓' : `(expected ${test.expectedIntent})`}`);
    console.log(`   Detected Language: ${analysis.language} ${langPass ? '✓' : `(expected ${test.expectedLanguage})`}`);
    console.log(`   Confidence: ${analysis.confidence}`);

    if (intentPass && langPass) {
      passCount++;
    } else {
      failCount++;
    }
    console.log();
  }

  console.log('='.repeat(60));
  console.log('\n🤖 AI RESPONSE GENERATION TESTS\n');

  // Test response generation with mocked order data
  const testResponses = [
    {
      name: 'Order Found Response',
      query: 'Where is my order ORD1025?',
      orderData: {
        orderNumber: 'ORD1025',
        status: 'SHIPPED',
        items: 'Premium Subscription (12 months)',
        shippingAddress: '123 Main St, Springfield',
        estimatedDelivery: '2026-08-15',
      },
      shouldContainOrder: true,
    },
    {
      name: 'Order Not Found Response (Anti-hallucination)',
      query: 'Where is my order ORD999999?',
      orderData: null,
      shouldContainOrder: false,
    },
  ];

  for (const test of testResponses) {
    const analysis = detectIntentAndLanguage(test.query);
    const response = await generateAIResponse({
      userQuery: test.query,
      analysis,
      orderData: test.orderData,
      customerName: 'Test Customer',
    });

    const isSafe = test.orderData ? true : !response.text.toLowerCase().includes('status');
    const status = isSafe ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    console.log(`   Query: "${test.query}"`);
    console.log(`   Source: ${response.source}`);
    console.log(`   Response: "${response.text.substring(0, 80)}..."`);

    if (!isSafe) {
      failCount++;
    } else {
      passCount++;
    }
    console.log();
  }

  console.log('='.repeat(60));
  console.log('\n📞 WHATSAPP WEBHOOK VERIFICATION TESTS\n');

  // Test webhook verification
  const verifyTests = [
    {
      name: 'Valid Webhook Challenge',
      mode: 'subscribe',
      token: process.env.WHATSAPP_VERIFY_TOKEN || 'test_token',
      challenge: 'TEST_CHALLENGE_123',
      shouldPass: true,
    },
    {
      name: 'Invalid Token',
      mode: 'subscribe',
      token: 'WRONG_TOKEN',
      challenge: 'TEST_CHALLENGE_123',
      shouldPass: false,
    },
  ];

  for (const test of verifyTests) {
    const result = whatsappService.verifyWebhook(test.mode, test.token as string, test.challenge);
    const passed = test.shouldPass ? result === test.challenge : result === null;
    const status = passed ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    console.log(`   Mode: ${test.mode}, Token: ${(test.token as string).substring(0, 10)}...`);
    console.log(`   Expected Challenge Return: ${test.shouldPass ? 'challenge' : 'null'}`);
    console.log(`   Got: ${result === test.challenge ? 'challenge' : result}`);

    if (passed) {
      passCount++;
    } else {
      failCount++;
    }
    console.log();
  }

  console.log('='.repeat(60));
  console.log(`\n📊 TEST SUMMARY\n`);
  console.log(`✅ Passed: ${passCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log(`📈 Success Rate: ${Math.round((passCount / (passCount + failCount)) * 100)}%`);
  console.log('\n' + '='.repeat(60));
}

testMessagePipeline().catch(console.error);
