import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Overview panel explains first project before user runs live generator.
export function ProjectOverview() {
  return (
    <Card className="border border-border bg-card/85">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Scraping</Badge>
          <Badge variant="outline">Link Selection</Badge>
          <Badge variant="outline">Markdown Output</Badge>
          <Badge variant="outline">Streaming Response</Badge>
        </div>
        <CardTitle className="text-3xl">What this project does</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-base leading-8 text-foreground/85 md:text-lg">
        <p>
          This demo starts from public company website content. It first scrapes
          landing-page text and available links, then asks an LLM which links are
          most useful for brochure context.
        </p>
        <p>
          After that, it fetches those selected pages and sends compact context into
          final model call that writes brochure in markdown. Result streams into UI
          so you can watch brochure appear live.
        </p>
      </CardContent>
    </Card>
  );
}
