import type { Metadata } from "next";
import MemoryGame from "@/components/game/memory-match";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `${siteConfig.memory.title} · ${siteConfig.fun.titleCn}`,
  description: siteConfig.memory.intro,
};

export default function MemoryPage() {
  return (
    <SubpageShell compact backHref="/fun/" backLabel="返回有趣的东西">
      <MemoryGame />
    </SubpageShell>
  );
}
