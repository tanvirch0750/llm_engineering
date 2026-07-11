import type { ComponentType } from 'react';

import { BrochureGenerator } from '@/features/projects/brochure/components/brochure-generator';
import { ProjectOverview as BrochureOverview } from '@/features/projects/brochure/components/project-overview';
import { brochureBuildSections } from '@/features/projects/brochure/content/how-it-was-built';
import { DispatchAssistant } from '@/features/projects/dispatch/components/dispatch-assistant';
import { ProjectOverview as DispatchOverview } from '@/features/projects/dispatch/components/project-overview';
import { dispatchBuildSections } from '@/features/projects/dispatch/content/how-it-was-built';
import { MeetingMinutesStudio } from '@/features/projects/meeting-minutes/components/meeting-minutes-studio';
import { ProjectOverview as MeetingMinutesOverview } from '@/features/projects/meeting-minutes/components/project-overview';
import { meetingMinutesBuildSections } from '@/features/projects/meeting-minutes/content/how-it-was-built';
import { RagOverview } from '@/features/projects/rag/components/project-overview';
import { RagWorkspace } from '@/features/projects/rag/components/rag-workspace';
import { ragBuildSections } from '@/features/projects/rag/content/how-it-was-built';

export type BuildSection = {
  title: string;
  body: string;
};

type ProjectFeature = {
  OverviewComponent: ComponentType;
  DemoComponent: ComponentType;
  buildSections: BuildSection[];
};

export const projectFeatureRegistry: Record<string, ProjectFeature> = {
  'brochure-generator': {
    OverviewComponent: BrochureOverview,
    DemoComponent: BrochureGenerator,
    buildSections: brochureBuildSections,
  },
  'meeting-minutes-ai': {
    OverviewComponent: MeetingMinutesOverview,
    DemoComponent: MeetingMinutesStudio,
    buildSections: meetingMinutesBuildSections,
  },
  'home-services-dispatch': {
    OverviewComponent: DispatchOverview,
    DemoComponent: DispatchAssistant,
    buildSections: dispatchBuildSections,
  },
  'agentic-rag': {
    OverviewComponent: RagOverview,
    DemoComponent: RagWorkspace,
    buildSections: ragBuildSections,
  },
};

export function getProjectFeature(slug: string) {
  return projectFeatureRegistry[slug];
}
