import { Router, Request, Response } from 'express';

const router = Router();

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface SolarAIChatRequest {
  messages: ChatMessage[];
  context?: {
    portalType?: 'customer' | 'business';
    userId?: string;
    projectId?: string;
    systemCapacityKw?: number;
    monthlyBillAverage?: number;
    discomProvider?: string;
  };
  modelPreferences?: {
    provider?: 'google-gemini' | 'openai' | 'anthropic' | 'custom';
    modelName?: string;
    temperature?: number;
    maxTokens?: number;
  };
}

/**
 * POST /api/solar-ai/chat
 * Future-ready endpoint for Solar AI integrations (e.g., Google Gemini, OpenAI, Anthropic Claude).
 */
router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { messages, context, modelPreferences }: SolarAIChatRequest = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PAYLOAD',
          message: 'The messages array is required and must contain at least one message.'
        }
      });
    }

    const latestMessage = messages[messages.length - 1];
    const provider = modelPreferences?.provider || process.env.SOLAR_AI_DEFAULT_PROVIDER || 'google-gemini';
    const isExternalConfigured = Boolean(
      process.env.GEMINI_API_KEY || 
      process.env.OPENAI_API_KEY || 
      process.env.ANTHROPIC_API_KEY
    );

    // =========================================================================
    // Future integration placeholder:
    // When ready, initialize Google Gen AI (Gemini SDK) or OpenAI SDK using:
    // const apiKey = process.env.GEMINI_API_KEY;
    // const response = await geminiModel.generateContent(...);
    // =========================================================================

    return res.status(200).json({
      success: true,
      readyForIntegration: true,
      providerRequested: provider,
      isExternalModelConfigured: isExternalConfigured,
      timestamp: new Date().toISOString(),
      data: {
        reply: {
          role: 'assistant',
          content: `[Solar AI Gateway Ready] Your request was received for provider "${provider}". Connect your GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to activate live generative streaming.`
        },
        echoLatestInput: latestMessage?.content || '',
        receivedContext: context || {},
        supportedProviders: [
          { id: 'google-gemini', name: 'Google Gemini Pro / Flash', envKey: 'GEMINI_API_KEY' },
          { id: 'openai', name: 'OpenAI GPT-4o / GPT-4o-mini', envKey: 'OPENAI_API_KEY' },
          { id: 'anthropic', name: 'Anthropic Claude 3.5 Sonnet', envKey: 'ANTHROPIC_API_KEY' }
        ]
      }
    });
  } catch (error: any) {
    console.error('[SolarAI Route Error]:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SOLAR_AI_ERROR',
        message: error?.message || 'Internal server error while processing Solar AI request.'
      }
    });
  }
});

/**
 * GET /api/solar-ai/providers
 * Returns health status and provider readiness for AI integrations.
 */
router.get('/providers', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    activeProvider: process.env.SOLAR_AI_DEFAULT_PROVIDER || 'google-gemini',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    openAIConfigured: Boolean(process.env.OPENAI_API_KEY),
    anthropicConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
    endpoints: {
      chat: 'POST /api/solar-ai/chat',
      stream: 'POST /api/solar-ai/chat/stream (upcoming)',
      providers: 'GET /api/solar-ai/providers'
    }
  });
});

export default router;
