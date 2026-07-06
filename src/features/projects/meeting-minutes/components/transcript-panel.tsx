import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TranscriptPanel({ transcript }: { transcript: string }) {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-2">
        <CardTitle className="text-3xl">Transcript</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          Raw transcript from uploaded audio. Use this to audit extracted minutes.
        </p>
      </CardHeader>
      <CardContent>
        <div className="max-h-[720px] overflow-y-auto rounded-2xl border border-border bg-background/60 p-5 text-sm leading-7 text-foreground/85 md:text-base">
          {transcript}
        </div>
      </CardContent>
    </Card>
  );
}
