import type { Metadata } from "next";
import { site } from "@/content/portfolio";
import { Editorial } from "./option1/editorial";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

/** src/middleware.ts picks a design for "/". This is only the fallback if it doesn't run. */
export default function Home() {
  return <Editorial />;
}
