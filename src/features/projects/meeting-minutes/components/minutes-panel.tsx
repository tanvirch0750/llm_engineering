import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MeetingMinutes } from "@/features/projects/meeting-minutes/server/types";

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      {items.length ? (
        <ul className="space-y-2 text-sm leading-7 text-foreground/85 md:text-base">
          {items.map((item) => (
            <li key={item} className="list-inside list-disc">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-6 text-muted-foreground">None recorded.</p>
      )}
    </div>
  );
}

export function MinutesPanel({ minutes }: { minutes: MeetingMinutes }) {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-[#2DD4BF] text-foreground">Structured output</Badge>
          <Badge variant="outline">Manager-ready</Badge>
        </div>
        <div className="space-y-2">
          <CardTitle className="text-3xl">{minutes.title}</CardTitle>
          <p className="text-base leading-7 text-muted-foreground">{minutes.summary}</p>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <DetailList title="Participants" items={minutes.participants} />
        <DetailList title="Decisions" items={minutes.decisions} />
        <DetailList title="Risks" items={minutes.risks} />
        <DetailList title="Open Questions" items={minutes.openQuestions} />
        <div className="md:col-span-2">
          <DetailList title="Follow-Ups" items={minutes.followUps} />
        </div>
      </CardContent>
    </Card>
  );
}
