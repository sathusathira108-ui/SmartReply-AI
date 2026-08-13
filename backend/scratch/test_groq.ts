import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function testGroq() {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseURL = process.env.OPENAI_BASE_URL || 'https://api.groq.com/openai/v1';
  const model = process.env.OPENAI_MODEL || 'llama-3.1-8b-instant';

  console.log('Testing Groq connection...');
  console.log('Base URL:', baseURL);
  console.log('Model:', model);
  console.log('API Key configured:', !!apiKey);

  if (!apiKey) {
    console.error('No API key found in env!');
    return;
  }

  try {
    const openai = new OpenAI({ apiKey, baseURL });
    const models = await openai.models.list();
    console.log('Successfully listed models! Models count:', models.data.length);
    
    // Try chat completion
    const completion = await openai.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Say hello in one word' }],
    });
    console.log('Chat completion response:', completion.choices[0]?.message?.content);
  } catch (error: any) {
    console.error('Error during Groq API call:', error.message || error);
  }
}

testGroq();
