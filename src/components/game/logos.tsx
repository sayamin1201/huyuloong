import type { ComponentType } from "react";
import Game2048Logo from "./2048/logo";
import MemoryMatchLogo from "./memory-match/logo";
import PipesLogo from "./pipes/logo";

/**
 * Optional logo registry for cards on the "有趣的东西" page.
 * Add a game logo as `"<game-id>": GameLogo`; cards whose `logo` field is
 * missing or not registered here keep the default circular ring.
 */
export const gameLogos: Record<string, ComponentType> = {
  "2048": Game2048Logo,
  "memory-match": MemoryMatchLogo,
  pipes: PipesLogo,
};
