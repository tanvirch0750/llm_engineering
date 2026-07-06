import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectOverview() {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Audio Upload</Badge>
          <Badge variant="outline">Transcription</Badge>
          <Badge variant="outline">Structured Extraction</Badge>
          <Badge variant="outline">Markdown Export</Badge>
        </div>
        <CardTitle className="text-3xl">What this project does</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-base leading-8 text-foreground/85 md:text-lg">
        <p>
          This demo turns recorded meeting audio into usable meeting minutes.
          Browser uploads file to server, OpenAI transcribes audio, then second
          model extracts concise summary, decisions, action items, risks, and
          follow-ups in strict JSON.
        </p>
        <p>
          Result is rendered as transcript, structured review cards, and exportable
          markdown. Goal is to show product thinking and clean orchestration, not
          only raw model output.
        </p>
      </CardContent>
    </Card>
  );
}
