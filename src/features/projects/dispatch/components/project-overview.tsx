import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectOverview() {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Tool Calling</Badge>
          <Badge variant="outline">Supabase Writes</Badge>
          <Badge variant="outline">Booking Workflow</Badge>
          <Badge variant="outline">Voice Reply</Badge>
        </div>
        <CardTitle className="text-3xl">What this project does</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-base leading-8 text-foreground/85 md:text-lg">
        <p>
          Northline Home Services runs like an operations copilot, not a toy chatbot.
          Assistant can search live service data, identify customers, check open slots,
          create bookings, reschedule work, cancel jobs, and open urgent tickets.
        </p>
        <p>
          Tool usage stays visible to reviewer. UI shows execution trace, structured
          results, and final spoken response so product value and engineering approach
          are both obvious during demo.
        </p>
      </CardContent>
    </Card>
  );
}
