import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/portfolio";
import { ProjectDetail } from "./project-detail";

/**
 * Project detail pages: /career-bridge, /mawjood, …
 *
 * Only the ids in the content file are generated (`dynamicParams = false`),
 * and static siblings like /option1 always take precedence over this dynamic
 * segment — anything else is a proper 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline || project.desc,
    openGraph: {
      title: project.title,
      description: project.tagline || project.desc,
      images: [{ url: project.img }],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();
  const i = projects.findIndex((p) => p.id === id);
  const next = projects[(i + 1) % projects.length];
  return <ProjectDetail project={project} next={next} />;
}
