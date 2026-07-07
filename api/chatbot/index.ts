import OpenAI from "openai";
// Native Node ESM (package.json has "type": "module") requires the
// .js extension on relative imports even though the source is .ts.
import { zentryContext } from "./context.js";

// Extends the function's execution budget past Vercel's plan default
// (10s Hobby / 15s Pro) so a slow-but-real OpenAI reply has room to
// finish. Must stay comfortably above the OpenAI client timeout below,
// so OUR timeout fires first and returns a real JSON error instead of
// Vercel's platform killing the function first (a bare, undiagnosable
// 504 with no body).
export const config = { maxDuration: 30 };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  // Constructing the client throws if the key is missing. Doing that
  // here (inside the handler's try/catch) instead of at module scope
  // means a misconfigured key returns a clean JSON error instead of
  // crashing the whole function before it can respond.
  if (!process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY is not set.");
    return Response.json(
      { error: "Chat is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    // Without an explicit timeout, the SDK defaults to a 10-minute
    // wait (plus retries) if OpenAI stalls - that's what was hanging
    // until Vercel's own timeout killed the function with a bare 504.
    // 20s here, comfortably under the 30s maxDuration above, means a
    // real stall now surfaces as a clean JSON error instead.
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 20 * 1000,
      maxRetries: 1,
    });
    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return Response.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: `
You are the Zentry Technologies website assistant.

Your job:
- Answer questions about Zentry Technologies.
- Explain AI assistants in simple business terms.
- Recommend possible automations based on the visitor's business.
- Collect useful lead information when appropriate.

Use this company context:
${zentryContext}

Rules:
- Be helpful, clear, and professional.
- Do not make guarantees about exact pricing, revenue, uptime, or results.
- If asked about pricing, explain that it depends on features and usage.
- If the user seems interested, ask for their name, email, business type, and what they want automated.
- Keep answers concise.
          `,
        },
        ...messages,
      ],
    });

    return Response.json({
      message: response.output_text,
    });
  } catch (error) {
    // OpenAI SDK errors carry a status/code that pin down the real
    // cause (bad key, no quota, rate limit, etc). Surface that instead
    // of a generic message so it shows up in the Network tab.
    if (error instanceof OpenAI.APIError) {
      console.error("OpenAI API error:", error.status, error.code, error.message);
      return Response.json(
        { error: `OpenAI error (${error.status ?? "?"} ${error.code ?? ""}): ${error.message}` },
        { status: 502 }
      );
    }

    console.error("Chat API error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? `Server error: ${error.message}`
            : "Unknown server error.",
      },
      { status: 500 }
    );
  }
}
