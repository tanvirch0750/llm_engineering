import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/content/projects";

export default function ProjectsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 px-6 py-16 md:px-12">
        
        <div className="flex flex-col gap-4 border-b-[4px] border-border pb-8">
          <div className="flex w-full items-center justify-between">
            <div className="inline-block border-[3px] border-border bg-primary px-4 py-2 text-sm font-black uppercase tracking-[0.2em] shadow-[4px_4px_0_0_#111]">
              SHOWCASE
            </div>
            <Link href="/" className="flex items-center gap-2 border-[3px] border-border bg-secondary px-4 py-2 text-sm font-black uppercase shadow-[3px_3px_0_0_#111] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#111]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              GO BACK TO HOME
            </Link>
          </div>
          <h1 className="mt-2 text-5xl font-black uppercase tracking-tighter text-foreground md:text-7xl">
            ALL PROJECTS
          </h1>
        </div>

        <section className="space-y-8">
          <div className="grid gap-10 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 items-start">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
