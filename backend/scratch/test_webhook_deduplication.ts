import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { WhatsAppService } from '../src/services/whatsappService';
import { messageDeduplicator } from '../src/utils/deduplicator';

async function testWebhookAndDeduplication() {
  console.log('🔍 WhatsApp Webhook & Deduplication Test Suite\n');
  console.log('='.repeat(70));

  const whatsappService = new WhatsAppService();
  let passCount = 0;
  let failCount = 0;

  // Test webhook verification
  console.log('\n📞 WEBHOOK VERIFICATION TESTS\n');

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'smartreply_verify_token_secret';

  const webhookTests = [
    {
      name: 'Valid Webhook Challenge (Subscribe Mode)',
      mode: 'subscribe',
      token: verifyToken,
      challenge: 'CHALLENGE_STRING_12345',
      shouldPass: true,
    },
    {
      name: 'Invalid Token (Challenge Should Fail)',
      mode: 'subscribe',
      token: 'WRONG_TOKEN_XYZ',
      challenge: 'CHALLENGE_STRING_12345',
      shouldPass: false,
    },
    {
      name: 'Invalid Mode (Should Fail)',
      mode: 'unsubscribe',
      token: verifyToken,
      challenge: 'CHALLENGE_STRING_12345',
      shouldPass: false,
    },
  ];

  for (const test of webhookTests) {
    const result = whatsappService.verifyWebhook(test.mode, test.token, test.challenge);
    const passed = test.shouldPass ? result === test.challenge : result === null;
    const status = passed ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    if (!passed) {
      console.log(`   Expected: ${test.shouldPass ? test.challenge : 'null'}`);
      console.log(`   Got: ${result}`);
      failCount++;
    } else {
      passCount++;
    }
  }

  // Test message extraction
  console.log('\n📬 INCOMING MESSAGE EXTRACTION TESTS\n');

  const samplePayloads = [
    {
      name: 'Valid Text Message',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '94771234567',
                      id: 'wamid_test_001',
                      timestamp: `${Math.floor(Date.now() / 1000)}`,
                      type: 'text',
                      text: { body: 'Hello, where is my order ORD1025?' },
                    },
                  ],
                  contacts: [
                    {
                      profile: { name: 'John Doe' },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      shouldExtract: true,
      expectedText: 'Hello, where is my order ORD1025?',
    },
    {
      name: 'Button Message',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '94771234567',
                      id: 'wamid_test_002',
                      timestamp: `${Math.floor(Date.now() / 1000)}`,
                      type: 'button',
                      button: { text: 'Yes', payload: 'yes_payload' },
                    },
                  ],
                  contacts: [{ profile: { name: 'Jane Doe' } }],
                },
              },
            ],
          },
        ],
      },
      shouldExtract: true,
      expectedText: 'Yes',
    },
    {
      name: 'Non-Message Event (Status Update)',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [
                    {
                      id: 'wamid_test_003',
                      status: 'delivered',
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      shouldExtract: false,
      expectedText: undefined,
    },
  ];

  for (const test of samplePayloads) {
    const result = whatsappService.extractIncomingMessage(test.payload);
    const extracted = result !== null;
    const passed = extracted === test.shouldExtract && (!extracted || result?.text === test.expectedText);
    const status = passed ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    if (!passed) {
      console.log(`   Expected extraction: ${test.shouldExtract}, Got: ${extracted}`);
      if (extracted && test.expectedText) {
        console.log(`   Expected text: "${test.expectedText}", Got: "${result?.text}"`);
      }
      failCount++;
    } else {
      if (result) {
        console.log(`   Customer: ${result.customerName}, Phone: ${result.customerPhone}, Message: "${result.text.substring(0, 40)}..."`);
      }
      passCount++;
    }
  }

  // Test status update extraction
  console.log('\n📊 STATUS UPDATE EXTRACTION TESTS\n');

  const statusTests = [
    {
      name: 'Delivered Status',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [
                    {
                      id: 'wamid_status_001',
                      status: 'delivered',
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      expectedStatus: 'DELIVERED',
    },
    {
      name: 'Read Status',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [
                    {
                      id: 'wamid_status_002',
                      status: 'read',
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      expectedStatus: 'READ',
    },
    {
      name: 'Failed Status',
      payload: {
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [
                    {
                      id: 'wamid_status_003',
                      status: 'failed',
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
      expectedStatus: 'FAILED',
    },
  ];

  for (const test of statusTests) {
    const result = whatsappService.extractStatusUpdate(test.payload);
    const passed = result?.status === test.expectedStatus;
    const status = passed ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    if (!passed) {
      console.log(`   Expected: ${test.expectedStatus}, Got: ${result?.status}`);
      failCount++;
    } else {
      console.log(`   Message ID: ${result?.whatsappMessageId}`);
      passCount++;
    }
  }

  // Test deduplication
  console.log('\n🔁 MESSAGE DEDUPLICATION TESTS\n');

  // Clear deduplicator for fresh test
  messageDeduplicator.clear();

  const deduplicationTests = [
    {
      name: 'First Message (Should Not Be Duplicate)',
      messageId: 'wamid_dup_test_001',
      shouldBeDuplicate: false,
    },
    {
      name: 'Same Message ID Again (Should Be Duplicate)',
      messageId: 'wamid_dup_test_001',
      shouldBeDuplicate: true,
    },
    {
      name: 'Different Message ID (Should Not Be Duplicate)',
      messageId: 'wamid_dup_test_002',
      shouldBeDuplicate: false,
    },
  ];

  for (const test of deduplicationTests) {
    const isDuplicate = messageDeduplicator.isDuplicate(test.messageId);
    const passed = isDuplicate === test.shouldBeDuplicate;
    const status = passed ? '✅ PASS' : '❌ FAIL';

    console.log(`${status} ${test.name}`);
    if (!passed) {
      console.log(`   Expected duplicate: ${test.shouldBeDuplicate}, Got: ${isDuplicate}`);
      failCount++;
    } else {
      console.log(`   Message ID: ${test.messageId}`);
      passCount++;
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(`\n📊 FINAL TEST SUMMARY\n`);
  console.log(`✅ Passed: ${passCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log(`📈 Success Rate: ${Math.round((passCount / (passCount + failCount)) * 100)}%`);
  console.log('\n' + '='.repeat(70));
}

testWebhookAndDeduplication().catch(console.error);
