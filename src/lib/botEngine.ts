export type BotPhase = "STRAFE" | "TELEGRAPH" | "ATTACK" | "RECOVER" | "FROZEN";

export type BotSnapshot = {
  phase: BotPhase;
  spell: "BOLT" | "FIREBALL" | null;
  x: number;
  z: number;
};

export function createBotClock() {
  return {
    phase: "STRAFE" as BotPhase,
    timer: 1.8,
    strafeDir: 1 as 1 | -1,
    spell: "BOLT" as "BOLT" | "FIREBALL",
    shotCount: 0,
  };
}