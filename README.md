# WhatsApp Agent Studio

Design, simulate, and operationalize a programmable WhatsApp support agent. Configure persona, intents, knowledge snippets, and automation triggers in a single workspace. Test the full conversation experience before shipping to production providers such as the WhatsApp Business Platform or Twilio.

## Features

- Persona builder with tone controls and escalation contact management
- Intent editor with keyword detection and templated response variables (`{{customerName}}`, `{{escalationContact}}`)
- Knowledge base snippets for FAQ fallbacks
- Automation designer for keyword-triggered workflows
- Conversation sandbox for rapid iteration with intent + knowledge debugging insights
- Dark UI optimized for operational teams

## Getting started

### Prerequisites

- Node.js 18+
- npm 9+ (bundled with Node) or pnpm/yarn if you prefer

### Installation

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to open the Studio.

### Production build

```bash
npm run build
npm start
```

## How it works

1. Configure the agent persona on the left column; tone adjustments propagate to simulated replies.
2. Define intents with comma-separated keyword lists. Responses support variables for personalization.
3. Use the conversation sandbox to post WhatsApp-style prompts and review the matched intent, knowledge record, and automations fired.
4. Expand the right column to author knowledge snippets and automation steps.

The `POST /api/respond` route runs a deterministic matcher (no external APIs required) so that everything works out-of-the-box. Replace `respondToMessage` in `lib/agent.ts` with your preferred LLM, RAG, or third-party orchestration when integrating with production systems.

## Deploying to WhatsApp providers

- **Meta Cloud API** – follow the [WhatsApp Cloud API quickstart](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started). Point incoming webhook events to a serverless adaptation of the `respondToMessage` logic and relay replies via `/messages`.
- **Twilio WhatsApp** – configure a webhook, translate the payload to the Studio contract, and use Twilio's Messages API to send agent replies. Automations can call Twilio Studio flows or Flex for human escalation.

## Project structure

```
app/
  (dashboard)/          # Main Studio UI
  api/respond/          # Simulation API route
components/             # Generic UI primitives
hooks/                  # Zustand stores
lib/                    # Agent logic + utilities
```

## Scripts

- `npm run dev` – start the Next.js dev server
- `npm run build` – create an optimized production build
- `npm start` – run the production server locally
- `npm run lint` – lint the project with Next.js ESLint config

## License

MIT
