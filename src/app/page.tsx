import { PortfolioHero } from "@/components/portfolio-hero";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/content/projects";

// Homepage introduces portfolio and renders expandable project grid.
export default function Home() {
  return (
    <main className="min-h-screen bg-background px-6 py-8 md:px-12 md:py-12">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10">
        <PortfolioHero />

        <section className="space-y-5">
          <div className="space-y-2">
            <p className="text-base font-medium uppercase tracking-[0.22em] text-muted-foreground">
              Projects
            </p>
            <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
              Live demos in this portfolio
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
