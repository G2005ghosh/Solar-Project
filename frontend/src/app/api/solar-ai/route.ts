import { NextRequest, NextResponse } from "next/server";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface SolarAIChatBody {
  messages: ChatMessage[];
  context?: {
    portalType?: "customer" | "business";
    userId?: string;
    projectId?: string;
    systemCapacityKw?: number;
    monthlyBillAverage?: number;
    discomProvider?: string;
  };
  modelPreferences?: {
    provider?: "google-gemini" | "openai" | "anthropic" | "custom";
    modelName?: string;
    temperature?: number;
    maxTokens?: number;
  };
}

/**
 * Next.js API Route for Solar AI
 * Endpoint: POST /api/solar-ai
 * Ready for future LLM integration (Google Gemini, OpenAI, Claude, etc.)
 */
export async function POST(req: NextRequest) {
  try {
    const body: SolarAIChatBody = await req.json();
    const { messages, context, modelPreferences } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_PAYLOAD",
            message: "Messages array is required and must contain at least one message."
          }
        },
        { status: 400 }
      );
    }

    const provider = modelPreferences?.provider || process.env.SOLAR_AI_DEFAULT_PROVIDER || "google-gemini";
    const latestMessage = messages[messages.length - 1];

    // =========================================================================
    // Future AI Model Integration Point:
    // To connect Google Gemini:
    //   import { GoogleGenerativeAI } from "@google/generative-ai";
    //   const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    //   const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    // =========================================================================

    return NextResponse.json({
      success: true,
      readyForIntegration: true,
      providerRequested: provider,
      isApiKeyConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
      data: {
        reply: {
          role: "assistant",
          content: `[Solar AI Gateway Route Ready] Received message: "${latestMessage.content}". When you supply your GEMINI_API_KEY or OPENAI_API_KEY, this route will stream live generative responses.`
        },
        context: context || {}
      }
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to process Solar AI request.";
    console.error("[Next.js SolarAI Route Error]:", errorMessage);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SOLAR_AI_ROUTER_ERROR",
          message: errorMessage
        }
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "ok",
    route: "/api/solar-ai",
    purpose: "Future LLM gateway for ApnaSolar Solar AI",
    supportedProviders: ["google-gemini", "openai", "anthropic"],
    activeDefault: process.env.SOLAR_AI_DEFAULT_PROVIDER || "google-gemini"
  });
}
