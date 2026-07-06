import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActionItem } from "@/features/projects/meeting-minutes/server/types";

export function ActionItemsPanel({ actionItems }: { actionItems: ActionItem[] }) {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-2">
        <CardTitle className="text-3xl">Action items</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          Commitments normalized into task, owner, and deadline fields.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {actionItems.length ? (
          actionItems.map((item, index) => (
            <div
              key={`${item.task}-${index}`}
              className="rounded-2xl border border-border bg-background/60 p-4"
            >
              <p className="font-semibold leading-7 text-foreground">{item.task}</p>
              <div className="mt-3 grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                <p>
                  <span className="font-medium text-foreground">Owner:</span> {item.owner}
                </p>
                <p>
                  <span className="font-medium text-foreground">Deadline:</span> {item.deadline}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background/60 p-5 text-sm leading-6 text-muted-foreground">
            No action items recorded.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
