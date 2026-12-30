# Zentry Technologies Website

The marketing site for Zentry Technologies, which builds custom AI assistants for small businesses. It includes an AI chatbot that answers questions about the company and a contact form that emails new leads.

**Live site:** [zentrytechnologies.com](https://www.zentrytechnologies.com)

![Home page with the chatbot open](docs/screenshot.jpg)

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Vercel serverless functions
- **Services:** OpenAI (chatbot), Resend (email)

## How it works

```
Browser ── /api/chatbot ──> OpenAI
        └─ /api/contact ──> Resend ──> inbox
```

API keys stay on the server. The browser only ever talks to the two endpoints above, and both treat everything it sends as untrusted.

**Chatbot** ([`api/chatbot/index.ts`](api/chatbot/index.ts))

- Accepts only `user` and `assistant` messages, so a caller cannot inject their own `system` prompt.
- Limits message length, history, reply size and requests per visitor to control cost.
- Uses a scoped system prompt to decline off-topic questions and resist attempts to override it.
- Logs provider errors on the server and shows visitors a generic message.

The company context is short enough to fit in the prompt, so there is no retrieval step (RAG). The rate limit is kept in memory per server instance, which is a deliberate tradeoff to avoid running a database for a small site.

**Contact form** ([`api/contact.ts`](api/contact.ts))

- Validates and length-limits every field on the server.
- Escapes visitor input before it goes into the HTML email.
- Uses a hidden honeypot field to discard simple bots.

## Running locally

```bash
npm install
npm run dev     # pages only, without the API
npm test        # chatbot and contact form tests
npm run build
```

To run the API functions too, copy `.env.example` to `.env`, add your keys, and use the [Vercel CLI](https://vercel.com/docs/cli): `npx vercel dev`.

The tests replace OpenAI and Resend with fakes, so they need no keys and send nothing.

## Credits

The initial UI was generated with Figma Make and then customized. Components in `src/app/components/ui` come from [shadcn/ui](https://ui.shadcn.com), and stock photos are from [Unsplash](https://unsplash.com).
