import { notFound } from "next/navigation";

import { ProjectShell } from "@/components/project-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectBySlug } from "@/content/projects";
import { brochureBuildSections } from "@/features/projects/brochure/content/how-it-was-built";

// Static params keep build-story route aligned with known project slugs.
export function generateStaticParams() {
  return [{ slug: "brochure-generator" }];
}

// Build-story page documents architecture and source translation decisions.
export default async function ProjectBuildPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project || slug !== "brochure-generator") {
    notFound();
  }

  return (
    <ProjectShell project={project}>
      <section className="grid gap-6">
        <Card className="border border-border bg-card/85">
          <CardHeader className="space-y-4">
            <Badge variant="secondary" className="w-fit uppercase tracking-[0.16em]">
              Architecture Review
            </Badge>
            <CardTitle className="text-3xl">How this system works together</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-base leading-7 text-foreground/85">
            <p>
              This page focuses on architecture, boundaries, execution flow, and
              engineering decisions behind project. Goal is to make implementation
              approach, system tradeoffs, and scaling strategy legible to senior
              engineers reviewing work.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {brochureBuildSections.map((section) => (
            <Card key={section.title} className="border border-border bg-card/85">
              <CardHeader>
                <CardTitle className="text-2xl">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-7 text-foreground/85 md:text-base">
                  {section.body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </ProjectShell>
  );
}
