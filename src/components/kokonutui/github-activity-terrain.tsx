"use client";

// components/github-activity-terrain.tsx
// Usage: <GithubActivityTerrain username="your-github-username" />
// No token needed: uses the public github-contributions-api.jogruber.de API.

import { useEffect, useState } from "react";
import ActivityTerrain from "@/components/kokonutui/activity-terrain";

interface Props {
  username: string;
  /** How many weeks to show (max ~52). */
  weeks?: number;
  title?: string;
  className?: string;
}

interface Day {
  date: string;
  count: number;
}

export default function GithubActivityTerrain({
  username,
  weeks = 26,
  title = "GitHub activity",
  className,
}: Props) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDays(null);
    setError(null);

    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error(`Couldn't load contributions for "${username}"`);
        return res.json();
      })
      .then((json: { contributions: Day[] }) => {
        if (cancelled) return;
        const today = new Date().toISOString().slice(0, 10);
        const list = json.contributions
          .filter((d) => d.date <= today)
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-weeks * 7);
        setDays(list);
      })
      .catch((e: Error) => !cancelled && setError(e.message));

    return () => {
      cancelled = true;
    };
  }, [username, weeks]);

  if (error) {
    return null;
  }

  if (!days?.length) {
    // Simple placeholder while loading, same size as the card.
    return (
      <div className="h-[380px] w-full max-w-2xl animate-pulse rounded-3xl bg-zinc-100 dark:bg-zinc-900" />
    );
  }

  return (
    <ActivityTerrain
      className={className}
      data={days.map((d) => d.count)}
      endDate={days.at(-1)!.date}
      title={title}
    />
  );
}