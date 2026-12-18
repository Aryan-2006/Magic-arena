"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ArenaScene, {
  type BotAttackKind,
  type BotShot,
  type DomainTheme,
} from "@/components/ArenaScene";
import HandTracker from "@/components/HandTracker";
import { SIGN_TO_SPELL, type SpellEvent } from "@/lib/gestureEngine";

const TRAINING_DUMMY_MAX_HP = 10000;
const DUMMY_MAX_HP = 100;
const PLAYER_MAX_HP = 100;

const formatSpellLabel = (spell: BotAttackKind) =>
  spell
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const DEFAULT_COOLDOWN_MS = 900;
const DOMAIN_SPELL_TYPES = new Set([
  "INFINITE_VOID",
  "ASTRAL_VOID",
  "MALEVOLENT_SHRINE",
  "ABYSSAL_VOID",
]);
const ULTIMATE_SPELL_TYPES = new Set([
  "EXCALIBUR",
  "SPIRIT_BOMB",
  "SERIOUS_PUNCH",
  "RASENSHURIKEN",
  "GETSUGA_TENSHO",
  "BAJRANG_GUN",
  "UNITED_STATES_OF_SMASH",
  "AMATERASU",
  "WATER_DRAGON_BULLET",
  "KIRIN",
  "ICE_AGE",
  "PLANETARY_DEVASTATION",
  "GALACTIC_SMASH",
  "PALM_OF_BUDDHA",
]);

const SPELL_COOLDOWN_MS: Record<string, number> = {
  BOLT: 350,
  DASH: 350,
  FIREBALL: 700,
  SHIELD: 1600,
  HEAL: 3000,
  DIMENSIONAL_SLASH: 1400,
  DRAGONS_BREATH: 1200,
  PURPLE_HOLLOW: 2200,
  DEAD_SUMMON: 1500,
  FROST_BLIZZARD: 1400,
  SAND_BURIAL: 1400,
  HOLY_SEAL: 1600,
  NUKE_VOID: 4500,
  INFINITE_VOID: 6000,
  ASTRAL_VOID: 6000,
  MALEVOLENT_SHRINE: 6000,
  ABYSSAL_VOID: 6000,
};

function getSpellCooldownMs(spellType: string): number {
  if (SPELL_COOLDOWN_MS[spellType] !== undefined) return SPELL_COOLDOWN_MS[spellType];
  if (DOMAIN_SPELL_TYPES.has(spellType)) return 6000;
  if (ULTIMATE_SPELL_TYPES.has(spellType)) return 5000;
  return DEFAULT_COOLDOWN_MS;
}

const KEY_SPELLS: Record<string, SpellEvent> = {
  "1": { type: "SHIELD" },
  "2": { type: "FIREBALL" },
  "3": { type: "BOLT" },
  "4": { type: "DASH" },
  "5": { type: "INFINITE_VOID" },
  "6": { type: "DIMENSIONAL_SLASH", dx: 0.35, dy: 0.2 },
  "7": { type: "ASTRAL_VOID" },
  "8": { type: "DRAGONS_BREATH" },
  "9": { type: "PURPLE_HOLLOW" },
  "0": { type: "DEAD_SUMMON" },
  "-": { type: "NUKE_VOID" },
  "=": { type: "MALEVOLENT_SHRINE" },
  "]": { type: "GALACTIC_SMASH" },
  "[": { type: "PALM_OF_BUDDHA" },
};

const SHIFT_SPELLS: Record<string, SpellEvent> = {
  "!": { type: "ABYSSAL_VOID" },   // Shift + 1
  "@": { type: "FROST_BLIZZARD" }, // Shift + 2
  "#": { type: "SAND_BURIAL" },    // Shift + 3
  "$": { type: "HOLY_SEAL" },      // Shift + 4
  "%": { type: "HEAL" },           // Shift + 5
};

const ALT_SPELLS: Record<string, SpellEvent> = {
  "1": { type: "EXCALIBUR" },
  "2": { type: "SPIRIT_BOMB" },
  "3": { type: "SERIOUS_PUNCH" },
  "4": { type: "RASENSHURIKEN" },
  "5": { type: "GETSUGA_TENSHO" },
  "6": { type: "BAJRANG_GUN" },
  "7": { type: "UNITED_STATES_OF_SMASH" },
  "8": { type: "AMATERASU" },
  "9": { type: "WATER_DRAGON_BULLET" },
  "0": { type: "KIRIN" },
  "-": { type: "ICE_AGE" },
  "=": { type: "PLANETARY_DEVASTATION" },
  "[": { type: "GALACTIC_SMASH" },
  "]": { type: "PALM_OF_BUDDHA" },
};

const DOCK_SPELLS: { label: string; event: SpellEvent }[] = [
  { label: "Shield", event: { type: "SHIELD" } },
  { label: "Fireball", event: { type: "FIREBALL" } },
  { label: "Bolt", event: { type: "BOLT" } },
  { label: "Dash", event: { type: "DASH" } },
  { label: "Infinite Void", event: { type: "INFINITE_VOID" } },
  { label: "Dim. Slash", event: { type: "DIMENSIONAL_SLASH", dx: 0.35, dy: 0.2 } },
  { label: "Astral Void", event: { type: "ASTRAL_VOID" } },
  { label: "Dragon Breath", event: { type: "DRAGONS_BREATH" } },
  { label: "Purple Hollow", event: { type: "PURPLE_HOLLOW" } },
  { label: "Dead Summon", event: { type: "DEAD_SUMMON" } },
  { label: "Nuke Void", event: { type: "NUKE_VOID" } },
  { label: "Malevolent Shrine", event: { type: "MALEVOLENT_SHRINE" } },
  { label: "Abyssal Void", event: { type: "ABYSSAL_VOID" } },
  { label: "Frost Blizzard", event: { type: "FROST_BLIZZARD" } },
  { label: "Sand Burial", event: { type: "SAND_BURIAL" } },
  { label: "Holy Seal", event: { type: "HOLY_SEAL" } },
  { label: "Heal", event: { type: "HEAL" } },
  { label: "Excalibur", event: { type: "EXCALIBUR" } },
  { label: "Spirit Bomb", event: { type: "SPIRIT_BOMB" } },
  { label: "Serious Punch", event: { type: "SERIOUS_PUNCH" } },
  { label: "Rasenshuriken", event: { type: "RASENSHURIKEN" } },
  { label: "Getsuga Tensho", event: { type: "GETSUGA_TENSHO" } },
  { label: "Bajrang Gun", event: { type: "BAJRANG_GUN" } },
  { label: "US of Smash", event: { type: "UNITED_STATES_OF_SMASH" } },
  { label: "Amaterasu", event: { type: "AMATERASU" } },
  { label: "Water Dragon", event: { type: "WATER_DRAGON_BULLET" } },
  { label: "Kirin", event: { type: "KIRIN" } },
  { label: "Ice Age", event: { type: "ICE_AGE" } },
  { label: "Planetary Dev.", event: { type: "PLANETARY_DEVASTATION" } },
  { label: "Galactic Smash", event: { type: "GALACTIC_SMASH" } },
  { label: "Palm of Buddha", event: { type: "PALM_OF_BUDDHA" } },
];

const ALL_ATTACK_TYPES = [
  "SHIELD", "FIREBALL", "BOLT", "DASH", "INFINITE_VOID", "ASTRAL_VOID", "DRAGONS_BREATH",
  "PURPLE_HOLLOW", "DEAD_SUMMON", "NUKE_VOID", "MALEVOLENT_SHRINE", "ABYSSAL_VOID",
  "FROST_BLIZZARD", "SAND_BURIAL", "HOLY_SEAL", "HEAL", "EXCALIBUR", "SPIRIT_BOMB",
  "SERIOUS_PUNCH", "RASENSHURIKEN", "GETSUGA_TENSHO", "BAJRANG_GUN", "UNITED_STATES_OF_SMASH",
  "AMATERASU", "WATER_DRAGON_BULLET", "KIRIN", "ICE_AGE", "PLANETARY_DEVASTATION",
  "GALACTIC_SMASH", "PALM_OF_BUDDHA", "DIMENSIONAL_SLASH",
] as const;

const SPELL_SIGNS: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const [key, ev] of Object.entries(SIGN_TO_SPELL)) {
    if (!ev) continue;
    (map[ev.type] ??= []).push(key);
  }
  return map;
})();

const ALL_POSES: string[] = (() => {
  const poses = new Set<string>();
  for (const key of Object.keys(SIGN_TO_SPELL)) {
    const [pose] = key.split(":");
    if (pose) poses.add(pose);
  }
  return ["ALL", ...Array.from(poses).sort()];
})();

const DOMAIN_THEMES: Record<string, { theme: Exclude<DomainTheme, null>; label: string }> = {
  INFINITE_VOID: { theme: "void", label: "DOMAIN EXPANSION: INFINITE VOID" },
  ASTRAL_VOID: { theme: "astral", label: "DOMAIN EXPANSION: ASTRAL VOID" },
  MALEVOLENT_SHRINE: { theme: "shrine", label: "DOMAIN EXPANSION: MALEVOLENT SHRINE" },
  ABYSSAL_VOID: { theme: "abyss", label: "DOMAIN EXPANSION: ABYSSAL VOID" },
};

const SPELL_DAMAGE: Record<string, number> = {
  FIREBALL: 18,
  BOLT: 12,
  DIMENSIONAL_SLASH: 45,
  DRAGONS_BREATH: 28,
  PURPLE_HOLLOW: 60,
  DEAD_SUMMON: 24,
  NUKE_VOID: 85,
  MALEVOLENT_SHRINE: 55,
  FROST_BLIZZARD: 20,
  SAND_BURIAL: 26,
  HOLY_SEAL: 38,
  INFINITE_VOID: 15,
  ASTRAL_VOID: 22,
  ABYSSAL_VOID: 25,
  EXCALIBUR: 95,
  SPIRIT_BOMB: 100,
  SERIOUS_PUNCH: 90,
  RASENSHURIKEN: 52,
  GETSUGA_TENSHO: 48,
  BAJRANG_GUN: 110,
  UNITED_STATES_OF_SMASH: 95,
  AMATERASU: 55,
  WATER_DRAGON_BULLET: 40,
  KIRIN: 75,
  ICE_AGE: 44,
  PLANETARY_DEVASTATION: 88,
  GALACTIC_SMASH: 115,
  PALM_OF_BUDDHA: 105,
};

const SPELL_SHORTCUTS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  const register = (table: Record<string, SpellEvent>, prefix: string) => {
    for (const [key, ev] of Object.entries(table)) {
      if (!map[ev.type]) {
        map[ev.type] = `${prefix}${key}`;
      }
    }
  };
  register(KEY_SPELLS, "");
  register(SHIFT_SPELLS, "Shift+");
  register(ALT_SPELLS, "Alt+");
  return map;
})();

function getSpellTooltip(label: string, spellType: string): string {
  const shortcut = SPELL_SHORTCUTS[spellType];
  const dmg = SPELL_DAMAGE[spellType];
  const cdSec = (getSpellCooldownMs(spellType) / 1000).toFixed(1);
  const parts = [label];
  if (shortcut) parts.push(`Key: ${shortcut}`);
  if (dmg !== undefined) parts.push(`DMG: ${dmg}`);
  parts.push(`CD: ${cdSec}s`);
  return parts.join(" • ");
}

export default function Home() {
  const [status, setStatus] = useState("Ready");
  const [activeSpell, setActiveSpell] = useState<string | null>(null);
  const [spellSeq, setSpellSeq] = useState(0);
  const [domainActive, setDomainActive] = useState(false);
  const [domainTheme, setDomainTheme] = useState<DomainTheme>(null);
  const [slashAngle, setSlashAngle] = useState<number | null>(null);
  const [thirdPerson, setThirdPerson] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [showCoverage, setShowCoverage] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [cheatQuery, setCheatQuery] = useState("");
  const [cheatPoseFilter, setCheatPoseFilter] = useState("ALL");
  const [cheatMissingOnly, setCheatMissingOnly] = useState(false);

  const [botMode, setBotMode] = useState(true);
  const botModeRef = useRef(botMode);

  const [botStatus, setBotStatus] = useState("BOT: Ready");
  const [matchOutcome, setMatchOutcome] = useState<"VICTORY" | "DEFEAT" | null>(null);
  const matchOutcomeRef = useRef<"VICTORY" | "DEFEAT" | null>(matchOutcome);

  useEffect(() => {
    botModeRef.current = botMode;
  }, [botMode]);

  useEffect(() => {
    matchOutcomeRef.current = matchOutcome;
  }, [matchOutcome]);

  const [shieldActive, setShieldActive] = useState(false);
  const shieldUntilRef = useRef(0);

  const targetMaxHp = botMode ? DUMMY_MAX_HP : TRAINING_DUMMY_MAX_HP;
  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [dummyHp, setDummyHp] = useState(DUMMY_MAX_HP);
  const [dummyHitFlash, setDummyHitFlash] = useState(false);
  const [lastHitText, setLastHitText] = useState<string | null>(null);

  const respawnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const smokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [smokeRunning, setSmokeRunning] = useState(false);
  const [cooldownsSec, setCooldownsSec] = useState<Record<string, number>>({});
  const cooldownUntilRef = useRef<Record<string, number>>({});
  const spellTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const seenSpellsRef = useRef<Record<string, number>>({});
  const [seenCounts, setSeenCounts] = useState<Record<string, number>>({});

  const clearSpellTimers = useCallback(() => {
    for (const timer of spellTimersRef.current) {
      clearTimeout(timer);
    }
    spellTimersRef.current = [];
    if (respawnTimerRef.current) {
      clearTimeout(respawnTimerRef.current);
      respawnTimerRef.current = null;
    }
    if (smokeTimerRef.current) {
      clearTimeout(smokeTimerRef.current);
      smokeTimerRef.current = null;
    }
    setSmokeRunning(false);
  }, []);

  const scheduleSpellTimer = useCallback((fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      spellTimersRef.current = spellTimersRef.current.filter((t) => t !== timer);
      fn();
    }, ms);
    spellTimersRef.current.push(timer);
  }, []);

  const handleBotFire = useCallback((shot: BotShot) => {
    if (matchOutcomeRef.current !== null) return;
    setBotStatus(`BOT CAST: ${formatSpellLabel(shot.spell)}`);
  }, []);

  const handleBotImpact = useCallback((shot: BotShot, blockedByMesh: boolean) => {
    if (matchOutcomeRef.current !== null) return;
    const label = formatSpellLabel(shot.spell);
    if (blockedByMesh || performance.now() < shieldUntilRef.current) {
      setLastHitText(`BLOCKED ${label} with SHIELD!`);
      return;
    }
    setPlayerHp((prev) => {
      const next = Math.max(0, prev - shot.damage);
      setLastHitText(`-${shot.damage} (BOT ${label})`);
      if (next === 0) {
        matchOutcomeRef.current = "DEFEAT";
        setMatchOutcome("DEFEAT");
      }
      return next;
    });
  }, []);

  const applyDummyDamage = useCallback(
    (_spellType: string, dmg: number, tag: string) => {
      if (matchOutcomeRef.current !== null) return;
      setDummyHitFlash(true);
      setLastHitText(`-${dmg} (${tag})`);
      scheduleSpellTimer(() => setDummyHitFlash(false), 180);

      const isBot = botModeRef.current;
      const maxHp = isBot ? DUMMY_MAX_HP : TRAINING_DUMMY_MAX_HP;

      setDummyHp((prev) => {
        const next = Math.max(0, prev - dmg);
        if (next === 0) {
          if (isBot) {
            matchOutcomeRef.current = "VICTORY";
            setMatchOutcome("VICTORY");
            setLastHitText("BOT DEFEATED!");
          } else if (!respawnTimerRef.current) {
            setLastHitText("DUMMY KO — Respawning...");
            respawnTimerRef.current = setTimeout(() => {
              setDummyHp(maxHp);
              setLastHitText(null);
              respawnTimerRef.current = null;
            }, 2200);
          }
        }
        return next;
      });
    },
    [scheduleSpellTimer]
  );

  const handleSpell = useCallback(
    (e: SpellEvent) => {
      if (e.type === "NONE" || matchOutcomeRef.current !== null) return;

      if (e.type === "DOMAIN_CHARGING") {
        setStatus(`Crossing fingers... ${Math.round(e.progress * 100)}%`);
        return;
      }
      if (e.type === "SLASH_CHARGING") {
        setStatus(
          e.progress >= 1
            ? "DRAG TO SLASH!"
            : `Holding pinch... ${Math.round(e.progress * 100)}%`
        );
        return;
      }

      const now = performance.now();
      const until = cooldownUntilRef.current[e.type] ?? 0;
      if (now < until) {
        const left = ((until - now) / 1000).toFixed(1);
        setStatus(`${e.type} on cooldown (${left}s)`);
        return;
      }

      const cooldownMs = getSpellCooldownMs(e.type);
      cooldownUntilRef.current[e.type] = now + cooldownMs;
      setCooldownsSec((prev) => ({
        ...prev,
        [e.type]: Math.max(prev[e.type] ?? 0, Number((cooldownMs / 1000).toFixed(1))),
      }));

      seenSpellsRef.current[e.type] = (seenSpellsRef.current[e.type] ?? 0) + 1;
      setSeenCounts({ ...seenSpellsRef.current });
      if (process.env.NODE_ENV !== "production") {
        const missing = ALL_ATTACK_TYPES.filter((t) => !seenSpellsRef.current[t]);
        console.table(seenSpellsRef.current);
        console.log("Remaining untested:", missing);
      }

      setSpellSeq((n) => n + 1);

      if (e.type === "HEAL") {
        setStatus("HEAL");
        setActiveSpell("HEAL");
        setPlayerHp((hp) => Math.min(PLAYER_MAX_HP, hp + 35));
        setLastHitText("+35 HP");
        scheduleSpellTimer(() => setActiveSpell(null), 900);
        return;
      }

      if (e.type === "SHIELD") {
        shieldUntilRef.current = performance.now() + 1200;
        setShieldActive(true);
        setStatus("SHIELD");
        setActiveSpell("SHIELD");
        scheduleSpellTimer(() => setActiveSpell(null), 900);
        scheduleSpellTimer(() => {
          if (performance.now() >= shieldUntilRef.current) setShieldActive(false);
        }, 1250);
        return;
      }

      const domain = DOMAIN_THEMES[e.type];
      if (domain) {
        setStatus(domain.label);
        setActiveSpell(e.type);
        setDomainTheme(domain.theme);
        setDomainActive(true);
        scheduleSpellTimer(() => {
          setDomainActive(false);
          setDomainTheme(null);
        }, 5000);
        scheduleSpellTimer(() => setActiveSpell(null), 1200);
      } else if (e.type === "DIMENSIONAL_SLASH") {
        setStatus("DIMENSIONAL SLASH!");
        setActiveSpell("DIMENSIONAL_SLASH");
        setSlashAngle(Math.atan2(e.dy, e.dx));
        scheduleSpellTimer(() => setSlashAngle(null), 600);
        scheduleSpellTimer(() => setActiveSpell(null), 600);
      } else {
        setStatus(e.type);
        setActiveSpell(e.type);
        scheduleSpellTimer(() => setActiveSpell(null), 750);
      }
    },
    [scheduleSpellTimer]
  );

  const stopSmokeTest = useCallback(() => {
    if (smokeTimerRef.current) {
      clearTimeout(smokeTimerRef.current);
      smokeTimerRef.current = null;
    }
    setSmokeRunning(false);
  }, []);

  const runSpellSmokeTest = useCallback(() => {
    if (smokeRunning) {
      stopSmokeTest();
      return;
    }
    setSmokeRunning(true);
    let idx = 0;

    const step = () => {
      if (idx >= ALL_ATTACK_TYPES.length) {
        setSmokeRunning(false);
        smokeTimerRef.current = null;
        const missing = ALL_ATTACK_TYPES.filter((t) => !seenSpellsRef.current[t]);
        console.table(seenSpellsRef.current);
        console.log("Smoke test complete. Missing:", missing);
        return;
      }

      const type = ALL_ATTACK_TYPES[idx++];
      const event: SpellEvent =
        type === "DIMENSIONAL_SLASH"
          ? { type: "DIMENSIONAL_SLASH", dx: 0.35, dy: 0.2 }
          : ({ type } as SpellEvent);

      cooldownUntilRef.current[type] = 0;
      handleSpell(event);

      const waitMs = Math.min(2500, Math.max(350, getSpellCooldownMs(type) + 120));
      smokeTimerRef.current = setTimeout(step, waitMs);
    };

    step();
  }, [handleSpell, smokeRunning, stopSmokeTest]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.repeat) return;

      const tag = (ev.target as HTMLElement | null)?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (ev.key === "Escape") {
        setShowCheatSheet(false);
        return;
      }

      if (isTyping) return;

      if (!ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.key.toLowerCase() === "g") {
        ev.preventDefault();
        setShowCheatSheet((v) => !v);
        return;
      }

      const spell = ev.altKey
        ? ALT_SPELLS[ev.key]
        : ev.shiftKey
        ? SHIFT_SPELLS[ev.key]
        : KEY_SPELLS[ev.key];
      if (spell) {
        if (ev.altKey) ev.preventDefault();
        handleSpell(spell);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSpell]);

  const resetArenaForMode = useCallback(
    (nextBotMode: boolean) => {
      clearSpellTimers();
      cooldownUntilRef.current = {};
      setCooldownsSec({});
      setActiveSpell(null);
      setDomainActive(false);
      setDomainTheme(null);
      setSlashAngle(null);
      setDummyHitFlash(false);
      setPlayerHp(PLAYER_MAX_HP);
      setDummyHp(nextBotMode ? DUMMY_MAX_HP : TRAINING_DUMMY_MAX_HP);
      matchOutcomeRef.current = null;
      setMatchOutcome(null);
      setShieldActive(false);
      shieldUntilRef.current = 0;
      setLastHitText(null);
      setBotStatus(nextBotMode ? "BOT: Ready" : "TRAINING: 10k Dummy");
      setStatus("Ready");
    },
    [clearSpellTimers]
  );

  const resetArena = useCallback(() => {
    resetArenaForMode(botModeRef.current);
  }, [resetArenaForMode]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = performance.now();
      const next: Record<string, number> = {};
      let changed = false;

      for (const [spell, expiresAt] of Object.entries(cooldownUntilRef.current)) {
        const remMs = expiresAt - now;
        if (remMs > 0) {
          next[spell] = Number((remMs / 1000).toFixed(1));
        } else {
          delete cooldownUntilRef.current[spell];
          changed = true;
        }
      }

      setCooldownsSec((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(next);
        if (!changed && prevKeys.length === nextKeys.length) {
          const same = nextKeys.every((k) => prev[k] === next[k]);
          if (same) return prev;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => clearSpellTimers();
  }, [clearSpellTimers]);

  const playerHpPct = Math.max(0, Math.min(100, (playerHp / PLAYER_MAX_HP) * 100));
  const dummyHpPct = Math.max(0, Math.min(100, (dummyHp / targetMaxHp) * 100));
  const coveredCount = ALL_ATTACK_TYPES.filter((t) => (seenCounts[t] ?? 0) > 0).length;
  const missingTypes = ALL_ATTACK_TYPES.filter((t) => (seenCounts[t] ?? 0) === 0);

  const filteredAttackTypes = ALL_ATTACK_TYPES.filter((type) => {
    if (cheatMissingOnly && (seenCounts[type] ?? 0) > 0) return false;
    const signs = SPELL_SIGNS[type] ?? [];
    const matchesPose =
      cheatPoseFilter === "ALL" ||
      signs.some((s) => s.startsWith(`${cheatPoseFilter}:`));
    const q = cheatQuery.trim().toLowerCase();
    if (!q) return matchesPose;
    const label = type.replaceAll("_", " ").toLowerCase();
    return matchesPose && (label.includes(q) || signs.some((s) => s.toLowerCase().includes(q)));
  });

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#000",
        userSelect: "none",
      }}
    >
      {/* Full-bleed 3D Arena */}
      <div style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 0 }}>
        <ArenaScene
          domainActive={domainActive}
          domainTheme={domainTheme}
          slashAngle={slashAngle}
          thirdPerson={thirdPerson}
          activeSpell={activeSpell}
          spellSeq={spellSeq}
          dummyHp={dummyHp}
          dummyMaxHp={targetMaxHp}
          dummyHitFlash={dummyHitFlash}
          botMode={botMode}
          matchOver={matchOutcome !== null}
          shieldActive={shieldActive}
          onPointerLockChange={setPointerLocked}
          onAimHit={applyDummyDamage}
          onBotFire={handleBotFire}
          onBotImpact={handleBotImpact}
          onBotPhaseChange={setBotStatus}
        />
      </div>

      {/* Corner HandTracker */}
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          width: 240,
          height: 150,
          zIndex: 25,
          borderRadius: 12,
          overflow: "hidden",
          background: "rgba(2, 6, 23, 0.9)",
          border: "1px solid rgba(103, 232, 249, 0.35)",
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
        }}
      >
        <HandTracker onSpell={handleSpell} />
      </div>

      {/* Center Crosshair */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 20,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ position: "relative", width: 22, height: 22 }}>
          <span style={{ position: "absolute", left: "50%", top: 0, width: 2, height: 6, transform: "translateX(-50%)", background: "#67e8f9" }} />
          <span style={{ position: "absolute", left: "50%", bottom: 0, width: 2, height: 6, transform: "translateX(-50%)", background: "#67e8f9" }} />
          <span style={{ position: "absolute", left: 0, top: "50%", width: 6, height: 2, transform: "translateY(-50%)", background: "#67e8f9" }} />
          <span style={{ position: "absolute", right: 0, top: "50%", width: 6, height: 2, transform: "translateY(-50%)", background: "#67e8f9" }} />
        </div>
      </div>

      {/* Top-Left HUD */}
      <div
        style={{
          position: "fixed",
          top: 12,
          left: 12,
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          width: 360,
          maxWidth: "calc(100vw - 276px)",
          color: "#fff",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            padding: "8px 12px",
            borderRadius: 10,
            background: "rgba(2, 6, 23, 0.82)",
            border: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: "#67e8f9" }}>{status}</span>
          {botMode && <span style={{ fontSize: 11, color: "#fda4af" }}>{botStatus}</span>}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setThirdPerson((v) => !v)}
            style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, color: "#fff", background: "rgba(15,23,42,0.85)", border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer" }}
          >
            {thirdPerson ? "TPS" : "FPS"}
          </button>
          <button
            type="button"
            onClick={() => {
              const nextMode = !botMode;
              botModeRef.current = nextMode;
              setBotMode(nextMode);
              resetArenaForMode(nextMode);
            }}
            style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, color: "#fff", background: "rgba(15,23,42,0.85)", border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer" }}
          >
            {botMode ? "Bot Duel" : "10k Dummy"}
          </button>
          <button
            type="button"
            onClick={resetArena}
            style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, color: "#fff", background: "rgba(15,23,42,0.85)", border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer" }}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => setShowCheatSheet((v) => !v)}
            style={{
              padding: "5px 10px",
              borderRadius: 8,
              fontSize: 12,
              color: showCheatSheet ? "#020617" : "#e2e8f0",
              background: showCheatSheet ? "#67e8f9" : "rgba(15,23,42,0.85)",
              border: "1px solid rgba(103,232,249,0.35)",
              fontWeight: showCheatSheet ? 700 : 500,
              cursor: "pointer",
            }}
          >
            Signs (31) [G]
          </button>
          {process.env.NODE_ENV !== "production" && (
            <>
              <button
                type="button"
                onClick={() => setShowCoverage((v) => !v)}
                style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, color: "#67e8f9", background: "rgba(15,23,42,0.85)", border: "1px solid rgba(103,232,249,0.3)", cursor: "pointer" }}
              >
                Coverage ({coveredCount}/{ALL_ATTACK_TYPES.length})
              </button>
              <button
                type="button"
                onClick={runSpellSmokeTest}
                style={{
                  padding: "5px 10px",
                  borderRadius: 8,
                  fontSize: 12,
                  color: smokeRunning ? "#fda4af" : "#fde047",
                  background: "rgba(15,23,42,0.85)",
                  border: "1px solid rgba(253,224,71,0.35)",
                  cursor: "pointer",
                }}
              >
                {smokeRunning ? "Stop Test" : "Smoke 31"}
              </button>
            </>
          )}
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", background: "rgba(2,6,23,0.7)", padding: "4px 8px", borderRadius: 6 }}>
            {pointerLocked ? "Locked (Esc)" : "Click arena to lock"}
          </span>
        </div>

        {/* HP Bars */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            padding: "8px 12px",
            borderRadius: 10,
            background: "rgba(2, 6, 23, 0.82)",
            border: "1px solid rgba(255,255,255,0.16)",
            fontSize: 11,
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, color: "#6ee7b7" }}>
              <span>Player</span>
              <span>{playerHp}/{PLAYER_MAX_HP}</span>
            </div>
            <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
              <div style={{ width: `${playerHpPct}%`, height: "100%", background: "#34d399" }} />
            </div>
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, color: "#fcd34d" }}>
              <span>{botMode ? "Bot" : "Dummy"}</span>
              <span>{dummyHp}/{targetMaxHp}</span>
            </div>
            <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
              <div style={{ width: `${dummyHpPct}%`, height: "100%", background: "#fbbf24" }} />
            </div>
          </div>
        </div>

        {lastHitText && (
          <div style={{ width: "fit-content", padding: "4px 10px", borderRadius: 8, fontSize: 12, fontWeight: 700, color: "#fda4af", background: "rgba(2,6,23,0.82)" }}>
            {lastHitText}
          </div>
        )}

        {process.env.NODE_ENV !== "production" && showCoverage && (
          <div
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              background: "rgba(2, 6, 23, 0.9)",
              border: "1px solid rgba(103, 232, 249, 0.25)",
              fontSize: 10,
              maxHeight: 160,
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, color: "#67e8f9", fontWeight: 700 }}>
              <span>Tested: {coveredCount}/{ALL_ATTACK_TYPES.length}</span>
              <button
                type="button"
                onClick={() => {
                  seenSpellsRef.current = {};
                  setSeenCounts({});
                }}
                style={{ background: "none", border: "none", color: "#fda4af", cursor: "pointer", fontSize: 10 }}
              >
                Clear
              </button>
            </div>
            <div style={{ color: "#cbd5e1" }}>
              Missing: {missingTypes.length > 0 ? missingTypes.join(", ") : "None"}
            </div>
          </div>
        )}

        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.65)", padding: "2px 4px" }}>
          Catalog: {Object.keys(SPELL_DAMAGE).length} spells
        </div>
      </div>

      {/* Signs Cheat Sheet Modal [G] */}
      {showCheatSheet && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 35,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(2, 6, 23, 0.78)",
            backdropFilter: "blur(4px)",
            padding: 16,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
          onClick={() => setShowCheatSheet(false)}
        >
          <div
            style={{
              width: "min(760px, 95vw)",
              maxHeight: "82vh",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              padding: 18,
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.98)",
              border: "1px solid rgba(103, 232, 249, 0.35)",
              color: "#f8fafc",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: 15, color: "#67e8f9" }}>
                Spell Signs & Shortcuts ({filteredAttackTypes.length}/{ALL_ATTACK_TYPES.length})
              </strong>
              <button
                type="button"
                onClick={() => setShowCheatSheet(false)}
                style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.08)", color: "#fff", cursor: "pointer" }}
              >
                Close (Esc)
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <input
                type="text"
                value={cheatQuery}
                onChange={(e) => setCheatQuery(e.target.value)}
                placeholder="Filter spell or gesture..."
                style={{ flex: 1, minWidth: 180, padding: "6px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "#020617", color: "#fff", fontSize: 12 }}
              />
              <select
                value={cheatPoseFilter}
                onChange={(e) => setCheatPoseFilter(e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "#020617", color: "#fff", fontSize: 12 }}
              >
                {ALL_POSES.map((pose) => (
                  <option key={pose} value={pose}>
                    Pose: {pose}
                  </option>
                ))}
              </select>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#cbd5e1" }}>
                <input
                  type="checkbox"
                  checked={cheatMissingOnly}
                  onChange={(e) => setCheatMissingOnly(e.target.checked)}
                />
                Untested only
              </label>
            </div>

            <div style={{ overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 8 }}>
              {filteredAttackTypes.map((type) => {
                const signs = SPELL_SIGNS[type] ?? [];
                const shortcut = SPELL_SHORTCUTS[type];
                const dmg = SPELL_DAMAGE[type];
                const seen = seenCounts[type] ?? 0;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      handleSpell(
                        type === "DIMENSIONAL_SLASH"
                          ? { type: "DIMENSIONAL_SLASH", dx: 0.35, dy: 0.2 }
                          : ({ type } as SpellEvent)
                      );
                      setShowCheatSheet(false);
                    }}
                    style={{
                      textAlign: "left",
                      padding: 10,
                      borderRadius: 10,
                      background: "rgba(2, 6, 23, 0.85)",
                      border: seen > 0 ? "1px solid rgba(52, 211, 153, 0.4)" : "1px solid rgba(255,255,255,0.12)",
                      color: "#f8fafc",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: 12, fontWeight: 700 }}>
                      <span>{type.replaceAll("_", " ")}</span>
                      {shortcut && <span style={{ color: "#67e8f9" }}>{shortcut}</span>}
                    </div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
                      {signs.length > 0 ? signs.join(", ") : "No gesture mapped"}
                    </div>
                    <div style={{ fontSize: 10, color: "#cbd5e1", marginTop: 4 }}>
                      {dmg !== undefined ? `DMG ${dmg} • ` : ""}CD {(getSpellCooldownMs(type) / 1000).toFixed(1)}s • Seen {seen}x
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Single-Row Scrollable Spell Dock */}
      <div
        style={{
          position: "fixed",
          left: 12,
          right: 12,
          bottom: 12,
          zIndex: 20,
          display: "flex",
          gap: 6,
          overflowX: "auto",
          padding: 8,
          borderRadius: 12,
          background: "rgba(2, 6, 23, 0.88)",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        {DOCK_SPELLS.map((item) => {
          const spellType = item.event.type;
          const totalSec = getSpellCooldownMs(spellType) / 1000;
          const remSec = cooldownsSec[spellType] ?? 0;
          const onCooldown = remSec > 0;
          const pct = onCooldown ? Math.min(100, (remSec / totalSec) * 100) : 0;
          const shortcut = SPELL_SHORTCUTS[spellType];
          const hits = seenCounts[spellType] ?? 0;

          return (
            <button
              key={item.label}
              type="button"
              disabled={onCooldown}
              title={getSpellTooltip(item.label, spellType)}
              onClick={() => handleSpell(item.event)}
              style={{
                position: "relative",
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: 8,
                fontSize: 12,
                color: onCooldown ? "rgba(248,250,252,0.55)" : "#f8fafc",
                background: "rgba(255,255,255,0.1)",
                border: hits > 0
                  ? "1px solid rgba(52,211,153,0.45)"
                  : onCooldown
                  ? "1px solid rgba(103,232,249,0.25)"
                  : "1px solid rgba(255,255,255,0.16)",
                cursor: onCooldown ? "not-allowed" : "pointer",
                overflow: "hidden",
              }}
            >
              {onCooldown && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: 0,
                    height: 3,
                    width: `${pct}%`,
                    background: "#22d3ee",
                    transition: "width 90ms linear",
                  }}
                />
              )}
              <span style={{ position: "relative", zIndex: 1 }}>
                {item.label}
                {onCooldown ? ` (${remSec.toFixed(1)}s)` : ""}
              </span>
              {shortcut && (
                <span
                  style={{
                    position: "relative",
                    zIndex: 1,
                    padding: "1px 5px",
                    borderRadius: 5,
                    fontSize: 10,
                    fontWeight: 700,
                    color: "#67e8f9",
                    background: "rgba(2, 6, 23, 0.78)",
                    border: "1px solid rgba(103, 232, 249, 0.25)",
                  }}
                >
                  {shortcut}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Victory / Defeat Modal */}
      {matchOutcome && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(2, 6, 23, 0.74)",
            backdropFilter: "blur(4px)",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div
            style={{
              minWidth: 290,
              padding: "24px 28px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.96)",
              border: `1px solid ${
                matchOutcome === "VICTORY"
                  ? "rgba(52, 211, 153, 0.55)"
                  : "rgba(251, 113, 133, 0.55)"
              }`,
              color: "#f8fafc",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: matchOutcome === "VICTORY" ? "#34d399" : "#fb7185",
                marginBottom: 8,
              }}
            >
              {matchOutcome}
            </div>
            <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 18 }}>
              {lastHitText ?? (matchOutcome === "VICTORY" ? "Opponent defeated." : "You were defeated.")}
            </div>
            <button
              type="button"
              onClick={resetArena}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 700,
                color: "#020617",
                background: "#67e8f9",
                border: "none",
                cursor: "pointer",
              }}
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </main>
  );
}