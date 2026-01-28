"use client";

import { FormEvent, useState } from "react";
import { Panel } from "@/components/Panel";
import { useAgentStore, useConversationStore } from "@/hooks/useAgentStore";
import type { AgentResponse } from "@/lib/agent";
import { ArrowUpIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

const tones = [
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "enthusiastic", label: "Enthusiastic" },
  { value: "concise", label: "Concise" }
] as const;

export function Dashboard() {
  const { config, updatePersona, removeIntent, updateIntent, addIntent } = useAgentStore();
  const {
    messages,
    addMessage,
    resetConversation
  } = useConversationStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<AgentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setLoading(true);
    setError(null);

    const syntheticTimestamp = new Date().toISOString();
    const conversationPayload = [
      ...messages,
      { role: "user", text, id: `temp-${syntheticTimestamp}`, timestamp: syntheticTimestamp }
    ];

    addMessage({ role: "user", text });

    try {
      const response = await fetch("/api/respond", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text, config, conversation: conversationPayload })
      });

      if (!response.ok) {
        throw new Error("Failed to reach agent brain");
      }

      const data = (await response.json()) as AgentResponse;
      setLastResponse(data);
      addMessage({ role: "agent", text: data.reply });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Unknown error");
      addMessage({ role: "agent", text: "I'm having trouble responding right now." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-brand-300">Agent Studio</p>
          <h1 className="text-3xl font-semibold text-white">Build your WhatsApp Agent</h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Craft the persona, automations, and knowledge powering your WhatsApp assistant. Test the
            end-to-end experience directly in this workspace before deploying to Twilio or Meta Cloud
            API.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={resetConversation}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-brand-400 hover:text-white"
          >
            Reset conversation
          </button>
          <a
            href="https://developers.facebook.com/docs/whatsapp/cloud-api/get-started"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-400"
          >
            Deployment guide
          </a>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)_320px]">
        <Panel
          title="Persona & Tone"
          subtitle="Define how the agent introduces itself, answers questions, and escalates conversations"
        >
          <div className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wide text-slate-400">Agent name</label>
              <input
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.persona.name}
                onChange={(event) => updatePersona({ name: event.currentTarget.value })}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-slate-400">Role</label>
              <input
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.persona.role}
                onChange={(event) => updatePersona({ role: event.currentTarget.value })}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-slate-400">Greeting</label>
              <textarea
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.persona.greeting}
                rows={3}
                onChange={(event) => updatePersona({ greeting: event.currentTarget.value })}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-slate-400">Tone</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {tones.map((tone) => (
                  <button
                    key={tone.value}
                    type="button"
                    onClick={() => updatePersona({ tone: tone.value })}
                    className={cn(
                      "rounded-lg border border-white/10 px-3 py-2 text-sm transition",
                      config.persona.tone === tone.value
                        ? "border-brand-400 bg-brand-500/20 text-white"
                        : "bg-white/5 text-slate-300 hover:border-brand-400/60 hover:text-white"
                    )}
                  >
                    {tone.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-slate-400">Escalation contact</label>
              <input
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-brand-400 focus:outline-none"
                value={config.persona.escalationContact}
                onChange={(event) => updatePersona({ escalationContact: event.currentTarget.value })}
              />
            </div>
          </div>
        </Panel>

        <Panel
          title="Conversation Sandbox"
          subtitle="Send sample WhatsApp messages and preview automated replies"
          actions={
            <span className="text-xs text-slate-400">
              {messages.length ? `${messages.length} messages` : "No messages yet"}
            </span>
          }
          className="lg:col-span-1"
        >
          <div className="flex flex-col gap-4">
            <div className="h-[420px] overflow-y-auto pr-2 scrollbar-thin">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-slate-400">
                    Start the conversation with a customer question to see how the agent reacts.
                  </div>
                ) : (
                  messages.map((message) => (
                    <div key={message.id} className="flex flex-col gap-2">
                      <div
                        className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                          message.role === "user"
                            ? "self-start rounded-bl-md bg-white/10 text-white"
                            : "self-end rounded-br-md bg-brand-500/90 text-white"
                        )}
                      >
                        <p className="whitespace-pre-line">{message.text}</p>
                      </div>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500">
                        {message.role === "user" ? "Contact" : config.persona.name}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <form className="group relative flex items-center gap-3" onSubmit={handleSend}>
              <textarea
                className="h-16 flex-1 resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition focus:border-brand-400 focus:outline-none"
                placeholder="Type a WhatsApp message…"
                value={input}
                onChange={(event) => setInput(event.currentTarget.value)}
              />
              <button
                type="submit"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:bg-white/10"
                disabled={loading}
              >
                <ArrowUpIcon className="h-5 w-5" />
              </button>
            </form>
            {loading ? <p className="text-xs text-slate-400">Thinking like {config.persona.name}…</p> : null}
            {error ? <p className="text-xs text-red-400">{error}</p> : null}
            {lastResponse ? (
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-300">Debug</p>
                <dl className="mt-2 space-y-2">
                  <div>
                    <dt className="text-slate-400">Matched intent</dt>
                    <dd className="text-white">
                      {lastResponse.matchedIntent ? lastResponse.matchedIntent.label : "None"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Knowledge snippet</dt>
                    <dd className="text-white">
                      {lastResponse.matchedKnowledge ? lastResponse.matchedKnowledge.title : "None"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Automations triggered</dt>
                    <dd className="text-white">
                      {lastResponse.triggeredAutomations.length
                        ? lastResponse.triggeredAutomations.map((automation) => automation.label).join(", ")
                        : "None"}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : null}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Intents & Responses"
            subtitle="Keyword-based guardrails that keep conversations on track"
            actions={
              <button
                type="button"
                onClick={() =>
                  addIntent({
                    label: "New intent",
                    keywords: ["keyword"],
                    responseTemplate:
                      "Thanks for the message{{customerName}}. I'm routing this to the right playbook.",
                    handoff: {
                      enabled: false,
                      channel: "human",
                      target: ""
                    }
                  })
                }
                className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-200 transition hover:border-brand-400 hover:text-white"
              >
                Add intent
              </button>
            }
          >
            <div className="space-y-4">
              {config.intents.map((intent) => (
                <div key={intent.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      className="flex-1 rounded-md border border-white/10 bg-transparent px-2 py-1 text-sm text-white focus:border-brand-400 focus:outline-none"
                      value={intent.label}
                      onChange={(event) => updateIntent(intent.id, { label: event.currentTarget.value })}
                    />
                    <button
                      type="button"
                      className="text-[11px] uppercase tracking-widest text-slate-400 hover:text-red-400"
                      onClick={() => removeIntent(intent.id)}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-2">
                    <label className="text-[11px] uppercase tracking-widest text-slate-500">Keywords</label>
                    <input
                      className="mt-1 w-full rounded-md border border-white/10 bg-transparent px-2 py-1 text-xs text-white focus:border-brand-400 focus:outline-none"
                      value={intent.keywords.join(", ")}
                      onChange={(event) =>
                        updateIntent(intent.id, {
                          keywords: event.currentTarget.value
                            .split(",")
                            .map((keyword) => keyword.trim())
                            .filter(Boolean)
                        })
                      }
                    />
                  </div>
                  <div className="mt-2">
                    <label className="text-[11px] uppercase tracking-widest text-slate-500">Response template</label>
                    <textarea
                      className="mt-1 w-full rounded-md border border-white/10 bg-transparent px-2 py-2 text-xs text-white focus:border-brand-400 focus:outline-none"
                      rows={3}
                      value={intent.responseTemplate}
                      onChange={(event) =>
                        updateIntent(intent.id, { responseTemplate: event.currentTarget.value })
                      }
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Use variables like <code className="rounded bg-slate-950 px-1">{"{{customerName}}"}</code> and
                    <code className="ml-1 rounded bg-slate-950 px-1">{"{{escalationContact}}"}</code>.
                  </p>
                </div>
              ))}
              {config.intents.length === 0 ? (
                <p className="text-xs text-slate-400">No intents yet. Create one to auto-route frequent questions.</p>
              ) : null}
            </div>
          </Panel>

          <KnowledgePanel />
          <AutomationPanel />
        </div>
      </div>
    </div>
  );
}

function KnowledgePanel() {
  const { config, updateKnowledge, removeKnowledge, addKnowledge } = useAgentStore();

  return (
    <Panel
      title="Knowledge Base"
      subtitle="FAQ snippets used when no intent is matched"
      actions={
        <button
          type="button"
          onClick={() =>
            addKnowledge({
              title: "New answer",
              answer: "Provide a helpful answer here.",
              tags: ["general"]
            })
          }
          className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-200 transition hover:border-brand-400 hover:text-white"
        >
          Add article
        </button>
      }
    >
      <div className="space-y-4">
        {config.knowledge.map((item) => (
          <div key={item.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
            <input
              className="w-full rounded-md border border-white/10 bg-transparent px-2 py-1 text-sm text-white focus:border-brand-400 focus:outline-none"
              value={item.title}
              onChange={(event) => updateKnowledge(item.id, { title: event.currentTarget.value })}
            />
            <textarea
              className="mt-2 w-full rounded-md border border-white/10 bg-transparent px-2 py-2 text-xs text-white focus:border-brand-400 focus:outline-none"
              rows={3}
              value={item.answer}
              onChange={(event) => updateKnowledge(item.id, { answer: event.currentTarget.value })}
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <input
                className="flex-1 rounded-md border border-white/10 bg-transparent px-2 py-1 text-xs text-white focus:border-brand-400 focus:outline-none"
                value={item.tags.join(", ")}
                onChange={(event) =>
                  updateKnowledge(item.id, {
                    tags: event.currentTarget.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean)
                  })
                }
              />
              <button
                type="button"
                onClick={() => removeKnowledge(item.id)}
                className="text-[11px] uppercase tracking-widest text-slate-400 hover:text-red-400"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {config.knowledge.length === 0 ? (
          <p className="text-xs text-slate-400">Add snippets your agent can reuse for quick answers.</p>
        ) : null}
      </div>
    </Panel>
  );
}

function AutomationPanel() {
  const { config, addAutomation, updateAutomation, removeAutomation } = useAgentStore();

  return (
    <Panel
      title="Automations"
      subtitle="Design triggers that kick off replies, notifications, or escalations"
      actions={
        <button
          type="button"
          onClick={() =>
            addAutomation({
              label: "New automation",
              trigger: "keyword",
              action: "reply",
              payload: "Describe what should happen"
            })
          }
          className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-200 transition hover:border-brand-400 hover:text-white"
        >
          Add automation
        </button>
      }
    >
      <div className="space-y-4">
        {config.automations.map((automation) => (
          <div key={automation.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
            <input
              className="w-full rounded-md border border-white/10 bg-transparent px-2 py-1 text-sm text-white focus:border-brand-400 focus:outline-none"
              value={automation.label}
              onChange={(event) =>
                updateAutomation(automation.id, { label: event.currentTarget.value })
              }
            />
            <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
              <input
                className="rounded-md border border-white/10 bg-transparent px-2 py-1 text-xs text-white focus:border-brand-400 focus:outline-none"
                value={automation.trigger}
                onChange={(event) =>
                  updateAutomation(automation.id, { trigger: event.currentTarget.value })
                }
              />
              <select
                className="rounded-md border border-white/10 bg-transparent px-2 py-1 text-xs text-white focus:border-brand-400 focus:outline-none"
                value={automation.action}
                onChange={(event) =>
                  updateAutomation(automation.id, {
                    action: event.currentTarget.value as typeof automation.action
                  })
                }
              >
                <option className="bg-slate-900" value="reply">
                  Auto reply
                </option>
                <option className="bg-slate-900" value="handoff">
                  Escalate
                </option>
                <option className="bg-slate-900" value="schedule">
                  Schedule
                </option>
                <option className="bg-slate-900" value="notify">
                  Notify
                </option>
              </select>
            </div>
            <textarea
              className="mt-2 w-full rounded-md border border-white/10 bg-transparent px-2 py-2 text-xs text-white focus:border-brand-400 focus:outline-none"
              rows={3}
              value={automation.payload}
              onChange={(event) =>
                updateAutomation(automation.id, { payload: event.currentTarget.value })
              }
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => removeAutomation(automation.id)}
                className="text-[11px] uppercase tracking-widest text-slate-400 hover:text-red-400"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {config.automations.length === 0 ? (
          <p className="text-xs text-slate-400">
            No automations configured. Use triggers like <code className="rounded bg-slate-950 px-1">order status</code> or
            <code className="ml-1 rounded bg-slate-950 px-1">vip</code> to orchestrate actions.
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
