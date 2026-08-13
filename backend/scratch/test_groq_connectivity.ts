import dotenv from 'dotenv';
import path from 'path';
import OpenAI from 'openai';

// Load environment variables from backend .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function testGroqConnectivity() {
  console.log('🔍 Testing Groq AI Connectivity...\n');

  // Get environment variables
  const apiKey = process.env.OPENAI_API_KEY;
  const baseURL = process.env.OPENAI_BASE_URL;
  const model = process.env.OPENAI_MODEL;

  console.log('Configuration Status:');
  console.log(`  API Key Configured:  ${apiKey ? 'YES ✅' : 'NO ❌'}`);
  console.log(`  Base URL:            ${baseURL || 'NOT_CONFIGURED'}`);
  console.log(`  Model:               ${model || 'NOT_CONFIGURED'}`);
  console.log();

  if (!apiKey) {
    console.log('❌ Groq Status: NOT_CONFIGURED');
    console.log('   Missing: OPENAI_API_KEY environment variable');
    return;
  }

  try {
    console.log('🔍 Attempting to connect to Groq API...\n');

    const openai = new OpenAI({
      apiKey,
      ...(baseURL ? { baseURL } : {}),
    });

    // Test 1: List available models
    console.log('Test 1: Listing available models...');
    const models = await openai.models.list();
    console.log(`✅ Successfully listed models. Count: ${models.data.length}`);
    if (models.data.length > 0) {
      console.log(`   First model: ${models.data[0].id}`);
    }

    // Test 2: Test message generation
    console.log('\nTest 2: Testing message generation...');
    const response = await openai.chat.completions.create({
      model: model || 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful customer support assistant. Keep responses very brief.',
        },
        {
          role: 'user',
          content: 'Hello! How are you?',
        },
      ],
      temperature: 0.2,
      max_tokens: 100,
    });

    const generatedText = response.choices[0]?.message?.content || '';
    console.log(`✅ Message generation successful`);
    console.log(`   Response: "${generatedText.substring(0, 100)}..."`);
    console.log(`   Model used: ${response.model}`);
    console.log(`   Tokens used: ${response.usage?.total_tokens || 'N/A'}`);

    console.log('\n✅ Groq Status: CONNECTED');
  } catch (error: any) {
    console.log(`❌ Groq Status: ERROR`);
    console.log(`   Error: ${error.message}`);
    if (error.status) {
      console.log(`   Status Code: ${error.status}`);
    }
  }
}

testGroqConnectivity();
