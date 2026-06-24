import Link from "next/link";

import type { ReactNode } from "react";

import type { ProjectEntry } from "@/content/projects";
import { Badge } from "@/components/ui/badge";

// Shared shell keeps project detail pages aligned with homepage design system.
export function ProjectShell({
  project,
  currentTab,
  children,
}: {
  project: ProjectEntry;
  currentTab?: "demo" | "build";
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background px-6 py-12 md:px-12 text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8">
        
        <div className="flex flex-col gap-6 border-[4px] border-border bg-card p-6 md:flex-row md:items-start md:justify-between md:p-10 shadow-[8px_8px_0_0_#111]">
          <div className="space-y-6">
            <Link
              href="/projects"
              className="inline-flex w-fit items-center gap-2 border-[3px] border-border bg-secondary px-4 py-2 text-sm font-black uppercase shadow-[3px_3px_0_0_#111] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#111]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              BACK TO PORTFOLIO
            </Link>
            
            <div className="space-y-4">
              <Badge className="w-fit uppercase bg-[#2DD4BF] text-foreground tracking-[0.16em]">
                {project.status}
              </Badge>
              <h1 className="text-4xl font-black uppercase tracking-tighter md:text-6xl">
                {project.title}
              </h1>
              <p className="max-w-3xl text-xl font-bold leading-relaxed text-muted-foreground">
                {project.pageDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row md:flex-col lg:flex-row">
            {currentTab !== "demo" && (
              <Link
                href={`/projects/${project.slug}`}
                className="flex items-center justify-center gap-2 border-[4px] border-border bg-primary px-6 py-3 text-sm font-black uppercase shadow-[4px_4px_0_0_#111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#111]"
              >
                LIVE DEMO
              </Link>
            )}
            {currentTab !== "build" && (
              <Link
                href={`/projects/${project.slug}/how-it-was-built`}
                className="flex items-center justify-center gap-2 border-[4px] border-border bg-background px-6 py-3 text-sm font-black uppercase shadow-[4px_4px_0_0_#111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#111]"
              >
                BUILD STORY
              </Link>
            )}
          </div>
        </div>

        <div className="mt-4">
          {children}
        </div>
      </div>
    </main>
  );
}
