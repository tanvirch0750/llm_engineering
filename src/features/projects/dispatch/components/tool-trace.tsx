import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { DispatchTraceEvent } from "@/features/projects/dispatch/server/types";

export function ToolTrace({
  traces,
  isRunning,
}: {
  traces: DispatchTraceEvent[];
  isRunning: boolean;
}) {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-3xl">Tool execution trace</CardTitle>
          <Badge variant="outline">{isRunning ? "Running" : "Idle"}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {traces.length ? (
          traces.map((trace, index) => (
            <div key={`${trace.id}-${index}`} className="space-y-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    className={cn(
                      trace.status === "completed"
                        ? "bg-[#4ADE80] text-foreground"
                        : "bg-destructive text-destructive-foreground"
                    )}
                  >
                    {trace.status}
                  </Badge>
                  <span className="font-mono text-sm font-semibold">{trace.toolName}</span>
                </div>
                <p className="text-sm leading-6 text-foreground/85">{trace.summary}</p>
                <details className="rounded-lg border border-border bg-background/70 p-3 text-xs">
                  <summary className="cursor-pointer font-semibold uppercase tracking-wide text-foreground/75">
                    Args and result
                  </summary>
                  <div className="mt-3 space-y-3 font-mono text-[11px] leading-5 text-foreground/80">
                    <div>
                      <p className="mb-1 font-sans text-xs font-semibold uppercase tracking-wide">Args</p>
                      <pre className="overflow-x-auto whitespace-pre-wrap">{trace.argumentsJson}</pre>
                    </div>
                    <div>
                      <p className="mb-1 font-sans text-xs font-semibold uppercase tracking-wide">Result</p>
                      <pre className="overflow-x-auto whitespace-pre-wrap">{trace.resultJson}</pre>
                    </div>
                  </div>
                </details>
              </div>
              {index < traces.length - 1 ? <Separator /> : null}
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-background/60 p-6 text-sm leading-7 text-muted-foreground">
            Submit dispatch request to inspect multi-tool execution.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
