import { notFound } from "next/navigation";

import { getProjectBySlug } from "@/content/projects";
import { ProjectShell } from "@/components/project-shell";
import { BrochureGenerator } from "@/features/projects/brochure/components/brochure-generator";
import { ProjectOverview } from "@/features/projects/brochure/components/project-overview";

// Static params keep known portfolio routes explicit.
export function generateStaticParams() {
  return [{ slug: "brochure-generator" }];
}

// Dynamic project page renders project-specific experience by slug.
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  if (slug !== "brochure-generator") {
    notFound();
  }

  return (
    <ProjectShell project={project} currentTab="demo">
      <ProjectOverview />
      <BrochureGenerator />
    </ProjectShell>
  );
}
