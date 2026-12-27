import type { Metadata } from "next";
import AboutSection from "@/components/about-section";
import SubpageShell from "@/components/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "关于",
  description: siteConfig.about.paragraphs[0],
};

export default function AboutPage() {
  return (
    <SubpageShell>
      <AboutSection headingLevel="h1" />
    </SubpageShell>
  );
}
