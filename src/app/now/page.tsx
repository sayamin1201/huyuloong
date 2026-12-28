import type { Metadata } from "next";
import NowSection from "@/components/section/now-section";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "近况",
  description: siteConfig.now.intro,
};

export default function NowPage() {
  return (
    <SubpageShell>
      <NowSection headingLevel="h1" />
    </SubpageShell>
  );
}
