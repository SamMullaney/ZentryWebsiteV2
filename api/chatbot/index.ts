import OpenAI from "openai";
import { zentryContext } from "./context";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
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
    console.error("Chat API error:", error);

    return Response.json(
      { error: "Something went wrong with the chat request." },
      { status: 500 }
    );
  }
}
