"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActionItemsPanel } from "@/features/projects/meeting-minutes/components/action-items-panel";
import { MinutesPanel } from "@/features/projects/meeting-minutes/components/minutes-panel";
import { TranscriptPanel } from "@/features/projects/meeting-minutes/components/transcript-panel";
import { UploadDropzone } from "@/features/projects/meeting-minutes/components/upload-dropzone";
import type { MeetingMinutesResponse } from "@/features/projects/meeting-minutes/server/types";

export function MeetingMinutesStudio() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState("Ready to process meeting audio.");
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<MeetingMinutesResponse | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState("minutes");

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    setError(null);

    if (file) {
      setStatus(`Selected ${file.name}. Ready to generate minutes.`);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedFile || isProcessing) {
      return;
    }

    const formData = new FormData();
    formData.append("audio", selectedFile);

    setIsProcessing(true);
    setError(null);
    setResult(null);
    setStatus("Uploading audio and generating meeting minutes...");

    try {
      const response = await fetch("/api/projects/meeting-minutes-ai", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as MeetingMinutesResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Meeting minutes request failed.");
      }

      setResult(payload);
      setActiveTab("minutes");
      setStatus("Meeting minutes ready.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unexpected meeting minutes error.";
      setError(message);
      setStatus("Meeting minutes generation failed.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleCopyMarkdown() {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(result.markdown);
    setStatus("Markdown copied to clipboard.");
  }

  function handleDownloadMarkdown() {
    if (!result) {
      return;
    }

    const blob = new Blob([result.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${result.fileName.replace(/\.[^.]+$/, "") || "meeting-minutes"}.md`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Markdown download started.");
  }

  return (
    <section className="grid gap-6">
      <Card className="border border-border bg-card/85">
        <CardHeader className="space-y-3">
          <CardTitle className="text-3xl">Meeting minutes studio</CardTitle>
          <p className="text-base leading-7 text-muted-foreground">
            Upload recorded meeting audio, generate transcript on server, then review
            structured minutes, action items, and exportable markdown.
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <UploadDropzone
              fileName={selectedFile?.name}
              isDragging={isDragging}
              disabled={isProcessing}
              onFileChange={handleFileChange}
              onDragStateChange={setIsDragging}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" size="lg" disabled={!selectedFile || isProcessing}>
                {isProcessing ? "Processing..." : "Generate meeting minutes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={!result || isProcessing}
                onClick={handleCopyMarkdown}
              >
                Copy markdown
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={!result || isProcessing}
                onClick={handleDownloadMarkdown}
              >
                Download markdown
              </Button>
            </div>
          </form>

          <Separator />

          <div className="rounded-lg border border-border bg-background/60 px-4 py-3 text-sm leading-6">
            <p className="font-semibold">Status</p>
            <div className="mt-2 flex items-start gap-2 text-muted-foreground">
              {isProcessing ? <Spinner className="mt-1" /> : null}
              <p>{status}</p>
            </div>
            {error ? <p className="mt-2 text-destructive">{error}</p> : null}
          </div>
        </CardContent>
      </Card>

      {result ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="gap-6">
          <TabsList className="h-auto w-full justify-start gap-2 overflow-x-auto rounded-2xl border-[3px] border-border bg-card p-2 shadow-[4px_4px_0_0_#111]">
            <TabsTrigger
              value="minutes"
              className="min-w-[140px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-primary data-active:text-primary-foreground data-active:shadow-[3px_3px_0_0_#111]"
            >
              Minutes
            </TabsTrigger>
            <TabsTrigger
              value="actions"
              className="min-w-[150px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-[#2DD4BF] data-active:text-foreground data-active:shadow-[3px_3px_0_0_#111]"
            >
              Action Items
            </TabsTrigger>
            <TabsTrigger
              value="transcript"
              className="min-w-[140px] flex-none rounded-xl border-[3px] border-transparent px-5 py-3 text-sm font-black uppercase tracking-[0.14em] text-foreground/70 data-active:border-border data-active:bg-secondary data-active:text-secondary-foreground data-active:shadow-[3px_3px_0_0_#111]"
            >
              Transcript
            </TabsTrigger>
          </TabsList>

          <TabsContent value="minutes">
            <MinutesPanel minutes={result.minutes} />
          </TabsContent>

          <TabsContent value="actions">
            <ActionItemsPanel actionItems={result.minutes.actionItems} />
          </TabsContent>

          <TabsContent value="transcript">
            <TranscriptPanel transcript={result.transcript} />
          </TabsContent>
        </Tabs>
      ) : (
        <Card className="border border-border bg-card/85">
          <CardContent className="grid min-h-[260px] place-items-center p-8 text-center text-base leading-7 text-muted-foreground">
            <p>Generated transcript and structured meeting minutes will appear here.</p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
