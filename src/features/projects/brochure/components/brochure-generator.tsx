"use client";

import { startTransition, useDeferredValue, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// Markdown renderer styles streamed brochure output without new design system.
function MarkdownPreview({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ className, ...props }) => (
          <h1 className={cn("text-4xl font-semibold tracking-tight", className)} {...props} />
        ),
        h2: ({ className, ...props }) => (
          <h2 className={cn("mt-8 text-3xl font-semibold tracking-tight", className)} {...props} />
        ),
        h3: ({ className, ...props }) => (
          <h3 className={cn("mt-6 text-2xl font-medium tracking-tight", className)} {...props} />
        ),
        p: ({ className, ...props }) => (
          <p className={cn("mt-4 text-lg leading-8 text-foreground/90", className)} {...props} />
        ),
        ul: ({ className, ...props }) => (
          <ul className={cn("mt-4 list-disc space-y-2 pl-6 text-lg leading-8", className)} {...props} />
        ),
        ol: ({ className, ...props }) => (
          <ol className={cn("mt-4 list-decimal space-y-2 pl-6 text-lg leading-8", className)} {...props} />
        ),
        li: ({ className, ...props }) => <li className={cn("pl-1", className)} {...props} />,
        strong: ({ className, ...props }) => (
          <strong className={cn("font-semibold text-foreground", className)} {...props} />
        ),
      }}
    >
      {markdown}
    </ReactMarkdown>
  );
}

// Client component owns form state, fetch lifecycle, and streaming reader.
export function BrochureGenerator() {
  const [companyName, setCompanyName] = useState("Hugging Face");
  const [url, setUrl] = useState("https://huggingface.co");
  const [status, setStatus] = useState("Ready to generate brochure.");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const deferredOutput = useDeferredValue(output);
  const abortRef = useRef<AbortController | null>(null);

  // Cancel lets user stop long-running scrape + generation requests.
  function handleCancel() {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
    setStatus("Generation cancelled.");
  }

  // Stream reader appends model chunks progressively as they arrive.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setOutput("");
    setIsGenerating(true);
    setStatus("Scraping site and preparing brochure context...");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/projects/brochure-generator", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ companyName, url }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to start brochure generation.");
      }

      setStatus("Streaming brochure draft...");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });

        startTransition(() => {
          setOutput((current) => current + chunk);
        });
      }

      setStatus("Brochure ready.");
    } catch (caughtError) {
      if (caughtError instanceof DOMException && caughtError.name === "AbortError") {
        return;
      }

      const message = caughtError instanceof Error ? caughtError.message : "Unexpected error.";
      setError(message);
      setStatus("Generation failed.");
    } finally {
      abortRef.current = null;
      setIsGenerating(false);
    }
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Card className="border border-border bg-card/85 xl:sticky xl:top-8 xl:h-fit">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Run live brochure generator</CardTitle>
          <p className="text-base leading-7 text-muted-foreground">
            Enter company name and public website. Server scrapes site, selects
            useful links, then streams brochure into preview panel.
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-base font-medium" htmlFor="companyName">
                Company name
              </label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="Acme AI"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-base font-medium" htmlFor="websiteUrl">
                Website URL
              </label>
              <Input
                id="websiteUrl"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com"
                required
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={isGenerating}>
                {isGenerating ? "Generating..." : "Generate brochure"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={!isGenerating}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </div>
          </form>

          <Separator className="my-5" />

          <div className="space-y-2 text-base leading-7">
            <p className="font-medium">Status</p>
            <p className="text-muted-foreground">{status}</p>
            {error ? <p className="text-destructive">{error}</p> : null}
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Streaming brochure output</CardTitle>
          <p className="text-base leading-7 text-muted-foreground">
            Markdown preview updates as model returns content. Final result depends
            on public site content and your OpenAI API key.
          </p>
        </CardHeader>
        <CardContent className="min-h-[480px]">
          {deferredOutput ? (
            <MarkdownPreview markdown={deferredOutput} />
          ) : (
            <div className="grid min-h-[360px] place-items-center border border-dashed border-border bg-background/60 p-8 text-center text-base leading-7 text-muted-foreground">
              <p>Generated brochure will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
