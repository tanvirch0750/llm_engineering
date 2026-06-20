import Link from "next/link";

import type { ReactNode } from "react";

import type { ProjectEntry } from "@/content/projects";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Shared shell keeps project detail pages aligned with homepage design system.
export function ProjectShell({
  project,
  children,
}: {
  project: ProjectEntry;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background px-6 py-8 md:px-12 md:py-12">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
        <div className="flex flex-col gap-5 border border-border bg-card/85 p-6 md:flex-row md:items-start md:justify-between md:p-8">
          <div className="space-y-4">
            <Link
              href="/"
              className="text-sm uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
            >
              Back to portfolio
            </Link>
            <Badge variant="secondary" className="w-fit uppercase tracking-[0.16em]">
              {project.status}
            </Badge>
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
                {project.title}
              </h1>
              <p className="max-w-3xl text-base leading-7 text-muted-foreground md:text-lg">
                {project.pageDescription}
              </p>
            </div>
          </div>

          <Link
            href={`/projects/${project.slug}/how-it-was-built`}
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "self-start")}
          >
            How I build this project
          </Link>
        </div>

        {children}
      </div>
    </main>
  );
}
