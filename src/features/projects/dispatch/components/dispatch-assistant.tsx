"use client";

import {
  startTransition,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { LatestInsights } from "@/features/projects/dispatch/components/latest-insights";
import { OperationsDashboard } from "@/features/projects/dispatch/components/operations-dashboard";
import { PromptLibrary } from "@/features/projects/dispatch/components/prompt-library";
import { ToolTrace } from "@/features/projects/dispatch/components/tool-trace";
import { VoicePlayer } from "@/features/projects/dispatch/components/voice-player";
import type {
  DispatchArtifacts,
  DispatchHistoryMessage,
  DispatchResponse,
  DispatchTraceEvent,
} from "@/features/projects/dispatch/server/types";

const starterPrompts = [
  "My AC stopped working. I need someone tomorrow afternoon in Dhaka. My email is sara@example.com.",
  "Book drain cleaning for Rakib tomorrow morning. His email is rakib@example.com.",
  "Reschedule booking 1002 to day after tomorrow in the morning.",
  "What is your cancellation policy and emergency electrical service fee?",
];

const initialMessages: DispatchHistoryMessage[] = [
  {
    role: "assistant",
    content:
      "Northline Dispatch online. Ask about pricing, availability, bookings, reschedules, cancellations, or urgent support in Dhaka.",
  },
];

export function DispatchAssistant() {
  const [conversationId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<DispatchHistoryMessage[]>(initialMessages);
  const [input, setInput] = useState(starterPrompts[0]);
  const [enableVoice, setEnableVoice] = useState(true);
  const [status, setStatus] = useState("Ready for dispatch request.");
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [traces, setTraces] = useState<DispatchTraceEvent[]>([]);
  const [artifacts, setArtifacts] = useState<DispatchArtifacts>({});
  const [audioBase64, setAudioBase64] = useState<string | undefined>();
  const [audioMimeType, setAudioMimeType] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState("console");
  const [operationsRefreshKey, setOperationsRefreshKey] = useState(0);
  const formRef = useRef<HTMLFormElement | null>(null);

  function appendAssistantReply(payload: DispatchResponse) {
    startTransition(() => {
      setMessages((current) => [...current, { role: "assistant", content: payload.reply }]);
      setTraces((current) => [...current, ...payload.traces]);
      setArtifacts((current) => ({ ...current, ...payload.artifacts }));
      setAudioBase64(payload.audioBase64);
      setAudioMimeType(payload.audioMimeType);
      setOperationsRefreshKey((current) => current + 1);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = input.trim();

    if (!message || isRunning) {
      return;
    }

    const history = messages;

    setIsRunning(true);
    setError(null);
    setStatus("Running Northline dispatch workflow...");
    setAudioBase64(undefined);
    setAudioMimeType(undefined);
    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");

    try {
      const response = await fetch("/api/projects/home-services-dispatch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversationId,
          history,
          message,
          enableVoice,
        }),
      });
      const payload = (await response.json()) as DispatchResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Dispatch assistant request failed.");
      }

      appendAssistantReply(payload);
      setStatus(
        payload.traces.length
          ? `Completed ${payload.traces.length} tool call(s) for latest reply.`
          : "Reply generated without tool usage."
      );
    } catch (caughtError) {
      const messageText =
        caughtError instanceof Error ? caughtError.message : "Unexpected dispatch error.";
      setError(messageText);
      setStatus("Dispatch workflow failed.");
    } finally {
      setIsRunning(false);
    }
  }

  function handlePromptClick(prompt: string) {
    setInput(prompt);
    setActiveTab("console");
    const textarea = formRef.current?.querySelector("textarea");

    if (textarea instanceof HTMLTextAreaElement) {
      textarea.focus();
    }
  }

  return (
    <section className="grid gap-6">
      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-[#2DD4BF] text-foreground">Northline</Badge>
            <Badge variant="outline">Dhaka only</Badge>
            <Badge variant="outline">Real DB writes</Badge>
            <Badge variant="outline">Voice replies</Badge>
          </div>
          <CardTitle className="text-3xl">Dispatch workspace</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border bg-background/60 px-4 py-3 text-sm leading-6">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-semibold">Status</p>
                <p className="text-muted-foreground">{status}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {starterPrompts.map((prompt, index) => (
                  <Button
                    key={prompt}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handlePromptClick(prompt)}
                  >
                    Example {index + 1}
                  </Button>
                ))}
              </div>
            </div>
            {error ? <p className="mt-2 text-destructive">{error}</p> : null}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="gap-6">
        <TabsList className="h-auto w-full justify-start gap-2 overflow-x-auto rounded-2xl border-[3px] border-border bg-card p-2 shadow-[4px_4px_0_0_#111]">
          <TabsTrigger
            value="console"
            className="min-w-[132px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-primary data-active:text-primary-foreground data-active:shadow-[3px_3px_0_0_#111]"
          >
            Console
          </TabsTrigger>
          <TabsTrigger
            value="operations"
            className="min-w-[150px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-secondary data-active:text-secondary-foreground data-active:shadow-[3px_3px_0_0_#111]"
          >
            Operations
          </TabsTrigger>
          <TabsTrigger
            value="trace"
            className="min-w-[120px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-[#FDE047] data-active:text-foreground data-active:shadow-[3px_3px_0_0_#111]"
          >
            Trace
          </TabsTrigger>
          <TabsTrigger
            value="prompts"
            className="min-w-[170px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-[#2DD4BF] data-active:text-foreground data-active:shadow-[3px_3px_0_0_#111]"
          >
            Test Prompts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="console" className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)]">
          <Card className="border border-border bg-card/85">
            <CardHeader className="space-y-2">
              <CardTitle className="text-3xl">Dispatch console</CardTitle>
              <p className="text-sm leading-6 text-muted-foreground">
                Clean operator view for live conversation. Use Operations tab for full bookings and tickets history.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="max-h-[560px] space-y-4 overflow-y-auto rounded-lg border border-border bg-background/60 p-4">
                {messages.map((messageItem, index) => (
                  <div
                    key={`${messageItem.role}-${index}`}
                    className={cn(
                      "max-w-[90%] rounded-2xl border border-border px-4 py-3 text-sm leading-7 shadow-[3px_3px_0_0_#111]",
                      messageItem.role === "assistant"
                        ? "bg-secondary text-secondary-foreground"
                        : "ml-auto bg-primary text-primary-foreground"
                    )}
                  >
                    {messageItem.content}
                  </div>
                ))}
                {isRunning ? (
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-secondary px-4 py-3 text-sm shadow-[3px_3px_0_0_#111]">
                    <Spinner />
                    Northline is working through tools...
                  </div>
                ) : null}
              </div>

              <Separator />

              <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
                <Textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Describe issue, preferred time, and customer details."
                  rows={4}
                  disabled={isRunning}
                />

                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <label className="flex items-center gap-3 text-sm font-medium">
                    <Switch checked={enableVoice} onCheckedChange={setEnableVoice} />
                    Voice reply
                  </label>

                  <Button type="submit" size="lg" disabled={isRunning}>
                    {isRunning ? "Dispatching..." : "Send to Northline"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <LatestInsights artifacts={artifacts} />
            <VoicePlayer audioBase64={audioBase64} audioMimeType={audioMimeType} autoPlay={enableVoice} />
          </div>
        </TabsContent>

        <TabsContent value="operations">
          <OperationsDashboard refreshKey={operationsRefreshKey} />
        </TabsContent>

        <TabsContent value="trace">
          <ToolTrace traces={traces} isRunning={isRunning} />
        </TabsContent>

        <TabsContent value="prompts">
          <PromptLibrary onUsePrompt={handlePromptClick} />
        </TabsContent>
      </Tabs>
    </section>
  );
}
