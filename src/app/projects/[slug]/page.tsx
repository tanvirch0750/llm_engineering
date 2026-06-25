import { notFound } from "next/navigation";

import { getProjectBySlug } from "@/content/projects";
import { getProjectSlugs } from "@/content/projects";
import { ProjectShell } from "@/components/project-shell";
import { getProjectFeature } from "@/features/projects/project-registry";

// Static params keep known portfolio routes explicit.
export function generateStaticParams() {
  return getProjectSlugs();
}

// Dynamic project page renders project-specific experience by slug.
export default async function ProjectPage({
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

  const OverviewComponent = feature.OverviewComponent;
  const DemoComponent = feature.DemoComponent;

  return (
    <ProjectShell project={project} currentTab="demo">
      <OverviewComponent />
      <DemoComponent />
    </ProjectShell>
  );
}
