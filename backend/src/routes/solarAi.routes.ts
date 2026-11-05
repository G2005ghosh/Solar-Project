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

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      data: {
        reply: {
          role: 'assistant',
          content: 'Solar AI is ready. Connect an LLM provider to enable live answers.'
        },
        echoLatestInput: typeof latestMessage?.content === 'string' ? latestMessage.content.slice(0, 500) : '',
        receivedContext: {
          portalType: context?.portalType,
          projectId: context?.projectId,
          userId: req.user?.id
        },
        providerRequested: provider
      }
    });
  } catch (error) {
    console.error('[SolarAI Route Error]:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'SOLAR_AI_ERROR',
        message: 'Internal server error while processing Solar AI request.'
      }
    });
  }
});

router.get('/providers', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    endpoints: {
      chat: 'POST /api/solar-ai/chat',
      providers: 'GET /api/solar-ai/providers'
    }
  });
});

export default router;
