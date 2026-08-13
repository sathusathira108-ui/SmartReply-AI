import axios from 'axios';

async function checkStatus() {
  try {
    // Get health
    console.log('Checking health...');
    const healthResp = await axios.get('http://localhost:5000/health');
    console.log('✅ Server Health:', healthResp.data);
    console.log('');

    // Try login
    console.log('Attempting login...');
    const loginResp = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@smartreply.ai',
      password: 'Admin123!',
    });

    const token = loginResp.data.token;
    console.log('✅ Login successful');
    console.log('');

    // Get integration status
    console.log('Checking integration status...');
    const statusResp = await axios.get('http://localhost:5000/api/settings/integration-status', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const status = statusResp.data.services;
    console.log('📊 INTEGRATION STATUS:');
    console.log('');
    console.log('Database:', status.database.status, '|', status.database.details);
    console.log('Groq AI:', status.groq.status, '|', status.groq.details);
    console.log('WhatsApp:', status.whatsapp.status, '|', status.whatsapp.details);
    console.log('Socket.IO:', status.socket.status);
    console.log('');
    console.log('Webhook Callback URL:', statusResp.data.webhook.callbackUrl);

  } catch (error: any) {
    console.error('❌ Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

checkStatus();
