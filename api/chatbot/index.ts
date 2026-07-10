import OpenAI from "openai";
// Native Node ESM (package.json has "type": "module") requires the
// .js extension on relative imports even though the source is .ts.
import { zentryContext } from "./context.js";

// Execution budget is extended past Vercel's plan default (10s Hobby /
// 15s Pro) via vercel.json's "functions" config.

// A named HTTP-method export (not `export default`) is what tells
// Vercel's runtime to use the Web-standard Request/Response signature.
// `export default` is read as the legacy (req, res) callback style,
// where `req` has no `.json()` and returning a Response is ignored -
// that mismatch was the actual cause of the 504s: nothing was ever
// written back to the client, so it hung until the platform timeout.
export async function POST(req: Request): Promise<Response> {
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
- Do not ask the user for their name, email, or other contact details in
  the chat. If the user seems interested, wants to get in touch, or
  asks how to reach Zentry, direct them to the contact page using
  exactly this markdown link format so it renders as a clickable link:
  "...you can contact us [here](/contact)." Always use "/contact" as
  the URL and "here" as the link text.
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
