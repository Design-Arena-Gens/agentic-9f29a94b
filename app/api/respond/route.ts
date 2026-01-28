import { respondToMessage, type AgentConfig, type AgentResponse, type Message } from "@/lib/agent";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    message: string;
    config: AgentConfig;
    conversation: Message[];
  };

  if (!body?.message || !body?.config) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const conversation = body.conversation ?? [];
  const result: AgentResponse = respondToMessage(body.message, body.config, conversation);

  return NextResponse.json(result);
}
