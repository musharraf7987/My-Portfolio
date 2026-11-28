import type { Metadata } from "next";
import { site } from "@/content/portfolio";
import { Cinematic } from "./cinematic";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function Page() {
  return <Cinematic />;
}
