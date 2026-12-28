import type { Metadata } from "next";
import SubpageShell from "@/components/layout/subpage-shell";
import WritingSection from "@/components/section/writing-section";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "文章",
  description: siteConfig.writing.intro,
};

export default function WritingPage() {
  return (
    <SubpageShell>
      <WritingSection headingLevel="h1" />
    </SubpageShell>
  );
}
