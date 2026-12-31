import type { Metadata } from "next";
import PipesGame from "@/components/game/pipes";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `${siteConfig.pipes.title} · ${siteConfig.fun.titleCn}`,
  description: siteConfig.pipes.intro,
};

export default function PipesPage() {
  return (
    <SubpageShell
      compact
      backHref="/fun/"
      backLabel="返回有趣的东西"
    >
      <PipesGame />
    </SubpageShell>
  );
}
