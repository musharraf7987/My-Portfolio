"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import NumberFlow from "@number-flow/react";
import { stats } from "@/content/portfolio";
import { cn } from "@/lib/utils";

/** Digits roll from 0 to the value when scrolled into view (NumberFlow). */
export function CountUp({
  value,
  suffix,
  className,
  delay = 0,
}: {
  value: number;
  suffix?: string;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)}>
      <NumberFlow
        value={inView ? value : 0}
        suffix={suffix}
        trend={1}
        spinTiming={{ duration: 1500 + delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
        transformTiming={{ duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
        opacityTiming={{ duration: 400, easing: "ease-out" }}
      />
    </span>
  );
}

/** The four portfolio stats, styled by each option. */
export function StatList({
  className,
  itemClassName,
  valueClassName,
  labelClassName,
}: {
  className?: string;
  itemClassName?: string;
  valueClassName?: string;
  labelClassName?: string;
}) {
  return (
    <dl className={className}>
      {stats.map((s, i) => (
        <div key={s.label} className={cn("flex flex-col-reverse", itemClassName)}>
          <dt className={labelClassName}>{s.label}</dt>
          <dd className={valueClassName}>
            <CountUp value={s.value} suffix={s.suffix} delay={i * 180} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
