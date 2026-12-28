import type { Metadata } from "next";
import Game2048 from "@/components/game/2048";
import SubpageShell from "@/components/layout/subpage-shell";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `${siteConfig.game2048.title} · ${siteConfig.fun.titleCn}`,
  description: siteConfig.game2048.intro,
};

export default function Game2048Page() {
  return (
    <SubpageShell
      compact
      backHref="/fun/"
      backLabel="返回有趣的东西"
    >
      <Game2048 />
    </SubpageShell>
  );
}
