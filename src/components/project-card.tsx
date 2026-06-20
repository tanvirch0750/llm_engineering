import Link from "next/link";

import type { ProjectEntry } from "@/content/projects";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Project card keeps homepage grid consistent across future demos.
export function ProjectCard({ project }: { project: ProjectEntry }) {
  return (
    <Link href={`/projects/${project.slug}`} className="block h-full">
      <Card className="h-full border border-border bg-card transition-transform duration-200 hover:-translate-y-1 hover:ring-primary/25">
        <CardHeader className="gap-3">
          <Badge variant="secondary" className="w-fit uppercase tracking-[0.16em]">
            {project.status}
          </Badge>
          <CardTitle className="text-3xl">{project.title}</CardTitle>
          <CardDescription className="text-base leading-7 text-muted-foreground">
            {project.shortDescription}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3 text-base leading-7 text-foreground/80">
          <p>Source: `{project.sourceFolder}`</p>
          <div className="flex flex-wrap gap-2">
            {project.stack.map((item) => (
              <Badge key={item} variant="outline">
                {item}
              </Badge>
            ))}
          </div>
        </CardContent>

        <CardFooter className="justify-between text-base text-muted-foreground">
          <span>Open project</span>
          <span>See build story</span>
        </CardFooter>
      </Card>
    </Link>
  );
}
