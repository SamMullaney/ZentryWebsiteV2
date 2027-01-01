# Zentry Technologies Website

The marketing site for Zentry Technologies, which builds custom AI automation for small and medium-sized businesses. Visitors can watch example workflows play out, ask an AI assistant questions, and send an inquiry that arrives by email.

**Live site:** [zentrytechnologies.com](https://www.zentrytechnologies.com)

![Home page showing the animated background, the example workflow and the ask bar](docs/screenshot.jpg)

## Highlights

- **AI assistant:** an "Ask Zentry" bar on every page, backed by OpenAI and limited to questions about the company.
- **Workflow demo:** seven animated examples of business automation: texts, voice AI, CRM, inbox, invoices, follow-ups and reports.
- **Pin art background:** waves of light moving across a field of dots, drawn on a canvas without an animation library.
- **Contact form:** checked on the server and delivered by email through Resend.
- **Reduced motion:** visitors who turn animations off get a still background and finished workflow examples.

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | Vercel serverless functions |
| Services | OpenAI (assistant), Resend (email) |

## How it works

```
Browser ── /api/chatbot ──> OpenAI
        └─ /api/contact ──> Resend ──> inbox
```

API keys stay on the server. The browser only talks to these two endpoints, and both treat everything they receive as untrusted.

**Assistant** ([`api/chatbot/index.ts`](api/chatbot/index.ts))

- Accepts only `user` and `assistant` messages, so a caller cannot inject a `system` prompt.
- Limits message length, history, reply size and requests per visitor to control cost.
- Instructs the model to decline off-topic questions and ignore attempts to override its rules.
- Logs provider errors on the server and shows visitors a generic message.

**Contact form** ([`api/contact.ts`](api/contact.ts))

- Validates and length-limits every field.
- Escapes visitor input before it goes into the HTML email.
- Uses a hidden honeypot field to discard simple bots.

### Design decisions

- **No retrieval step (RAG).** The company context is short enough to fit in the prompt.
- **Rate limit kept in memory.** Counts are per server instance, which avoids running a database for a small site.
- **Canvas instead of a library.** The background is one component, [`PinArtBackground.tsx`](src/app/components/PinArtBackground.tsx), with its colors, speed and spacing set at the top of the file.

## Project structure

```
api/                  Serverless functions: assistant and contact form
src/app/pages/        Home, Services, About, Contact, 404
src/app/components/   Ask bar, workflow demo, background, navigation, UI kit
tests/                Tests for both API endpoints
```

## Running locally

```bash
npm install
npm run dev     # pages only, without the API
npm test        # assistant and contact form tests
npm run build
```

To run the API as well, copy `.env.example` to `.env`, add your keys, and start it with the [Vercel CLI](https://vercel.com/docs/cli): `npx vercel dev`.

The tests replace OpenAI and Resend with fakes, so they need no keys and send nothing.

## Credits

The initial UI was generated with Figma Make and then customized. Components in `src/app/components/ui` come from [shadcn/ui](https://ui.shadcn.com), and stock photos are from [Unsplash](https://unsplash.com).
