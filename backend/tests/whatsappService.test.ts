jest.mock('axios', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

import axios from 'axios';

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('WhatsAppService auth and URL configuration', () => {
  const originalAccessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const originalPhoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.WHATSAPP_ACCESS_TOKEN = '   test-token-123   \n';
    process.env.WHATSAPP_PHONE_NUMBER_ID = ' 123456789012345  ';
  });

  afterAll(() => {
    if (originalAccessToken === undefined) {
      delete process.env.WHATSAPP_ACCESS_TOKEN;
    } else {
      process.env.WHATSAPP_ACCESS_TOKEN = originalAccessToken;
    }

    if (originalPhoneNumberId === undefined) {
      delete process.env.WHATSAPP_PHONE_NUMBER_ID;
    } else {
      process.env.WHATSAPP_PHONE_NUMBER_ID = originalPhoneNumberId;
    }
  });

  it('uses a trimmed token and v25.0 WhatsApp Graph API URL with correct bearer header', async () => {
    mockedAxios.post.mockResolvedValue({
      status: 200,
      data: { messages: [{ id: 'wamid.123456789' }] },
    });

    const { env } = await import('../src/config/env');
    const { whatsappService } = await import('../src/services/whatsappService');

    env.WHATSAPP_ACCESS_TOKEN = env.WHATSAPP_ACCESS_TOKEN.trim();
    env.WHATSAPP_PHONE_NUMBER_ID = env.WHATSAPP_PHONE_NUMBER_ID.trim();

    const result = await whatsappService.sendTextMessage('+15551234567', 'Hello there');

    expect(result).toBe('wamid.123456789');
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://graph.facebook.com/v25.0/123456789012345/messages',
      expect.objectContaining({
        messaging_product: 'whatsapp',
        to: '15551234567',
        type: 'text',
      }),
      expect.objectContaining({
        headers: {
          Authorization: 'Bearer test-token-123',
          'Content-Type': 'application/json',
        },
      })
    );
  });
});
