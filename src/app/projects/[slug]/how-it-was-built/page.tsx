import { notFound } from "next/navigation";

import { ProjectShell } from "@/components/project-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectBySlug, getProjectSlugs } from "@/content/projects";
import { getProjectFeature } from "@/features/projects/project-registry";

// Static params keep build-story route aligned with known project slugs.
export function generateStaticParams() {
  return getProjectSlugs();
}

// Build-story page documents architecture and source translation decisions.
export default async function ProjectBuildPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const feature = getProjectFeature(slug);

  if (!project || !feature) {
    notFound();
  }

  return (
    <ProjectShell project={project} currentTab="build">
      <section className="grid gap-6">
        <Card>
          <CardHeader className="space-y-4">
            <Badge className="w-fit uppercase bg-primary text-primary-foreground tracking-widest">
              Architecture Review
            </Badge>
            <CardTitle className="text-4xl">How this system works together</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-lg leading-8 text-foreground/85">
            <p>
              This page focuses on architecture, boundaries, execution flow, and
              engineering decisions behind project. Goal is to make implementation
              approach, system tradeoffs, and scaling strategy legible to senior
              engineers reviewing work.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {feature.buildSections.map((section) => (
            <Card key={section.title}>
              <CardHeader>
                <CardTitle className="text-3xl">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-8 text-foreground/85 md:text-lg">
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
