import type { Metadata } from "next";
import FunSection from "@/components/section/fun-section";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "有趣的东西",
  description: siteConfig.fun.intro,
};

export default function FunPage() {
  return (
    <SubpageShell>
      <FunSection headingLevel="h1" />
    </SubpageShell>
  );
}
