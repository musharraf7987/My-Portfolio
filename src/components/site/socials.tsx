"use client";

import { GithubCard, generateFilledContributions } from "@/components/ui/GithubCard";
import { LinkedinCard } from "@/components/ui/LinkedInCard";
import { TwitterCard } from "@/components/ui/TwitterCard";
import { cn } from "@/lib/utils";
import { person, socials } from "@/content/portfolio";

const GITHUB_DEMO_TOTAL = 20;
const githubContributions = generateFilledContributions(
  socials.github.username,
  GITHUB_DEMO_TOTAL,
);

/**
 * The three profile cards (hover the link to open the live profile popover).
 * Shared by every option; each option just frames it differently.
 */
export function SocialCards({
  className,
  labelClassName,
  linkClassName,
}: {
  className?: string;
  labelClassName?: string;
  linkClassName?: string;
}) {
  const label = cn("text-base sm:text-lg", labelClassName);
  const link = cn("text-base sm:text-lg", linkClassName);
  return (
    <div className={cn("flex flex-wrap items-center gap-x-10 gap-y-6", className)}>
      <GithubCard
        username={socials.github.username}
        name={person.name}
        href={socials.github.url}
        themeScheme="green"
        contributionsData={githubContributions}
        totalContributions={GITHUB_DEMO_TOTAL}
        labelClassName={label}
        linkClassName={link}
      />
      <LinkedinCard
        username={socials.linkedin.username}
        name={person.name}
        href={socials.linkedin.url}
        headline={socials.linkedin.headline}
        connections={socials.linkedin.connections}
        location={socials.linkedin.location}
        company={socials.linkedin.company}
        avatarUrl={socials.linkedin.avatarUrl}
        bannerUrl={socials.linkedin.bannerUrl}
        labelClassName={label}
        linkClassName={link}
      />
      <TwitterCard
        username={socials.x.username}
        name={person.name}
        href={socials.x.url}
        labelClassName={label}
        linkClassName={link}
      />
    </div>
  );
}
