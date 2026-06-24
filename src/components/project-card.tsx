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
  // Let's use predefined colors for badges to give that brutalist look
  const badgeColors = ["bg-[#2DD4BF]", "bg-[#4ADE80]", "bg-[#FDE047]", "bg-[#F472B6]", "bg-[#60A5FA]"];

  return (
    <Card className="flex h-full flex-col justify-between transition-transform duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_0_#111]">
      <div>
        <CardHeader className="gap-3 pb-4">
          <CardTitle className="text-2xl">{project.title}</CardTitle>
          <CardDescription className="text-lg font-bold leading-relaxed text-foreground/80 line-clamp-4">
            {project.shortDescription}
          </CardDescription>
        </CardHeader>
      </div>

      <div className="border-t-[3px] border-border pt-4 mt-auto">
        <CardContent className="space-y-4 pb-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-[#2DD4BF] text-foreground hover:bg-[#2DD4BF]">
              {project.status}
            </Badge>
            {project.stack.map((item, i) => (
              <Badge key={item} className={`${badgeColors[(i + 1) % badgeColors.length]} text-foreground`}>
                {item}
              </Badge>
            ))}
          </div>
        </CardContent>

        <CardFooter className="flex border-none bg-transparent pt-0 pb-4">
          <Link href={`/projects/${project.slug}`} className="w-full flex justify-center items-center gap-2 border-[4px] border-border bg-primary px-4 py-3 text-base font-black uppercase shadow-[4px_4px_0_0_#111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#111]">
            VIEW PROJECT <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </Link>
        </CardFooter>
      </div>
    </Card>
  );
}
