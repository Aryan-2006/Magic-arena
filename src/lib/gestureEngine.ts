import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export type Landmark = NormalizedLandmark | { x: number; y: number; z?: number };
export type RawPose =
  | "NONE"
  | "OPEN_PALM"
  | "INDEX_UP"
  | "PEACE"
  | "SHAKA"
  | "ROCK_ON"
  | "THREE_FINGERS"
  | "FIST"
  | "CROSSED";
export type CastBank = "CORE" | "ELEMENTAL" | "ULTIMATE";
export type ExtendedPose =
  | "NONE"
  | "OPEN_PALM"
  | "PALM_DOWN"
  | "INDEX_UP"
  | "PEACE"
  | "CROSSED"
  | "SHAKA"
  | "ROCK_ON"
  | "THREE_FINGERS"
  | "GUN_L"
  | "THUMBS_UP"
  | "OK_PINCH"
  | "FIST";

export type SpellEvent =
  | { type: "NONE" }
  | { type: "DOMAIN_CHARGING"; progress: number }
  | { type: "SLASH_CHARGING"; progress: number }
  | { type: "DIMENSIONAL_SLASH"; dx: number; dy: number }
  | {
      type:
        | "SHIELD"
        | "FIREBALL"
        | "BOLT"
        | "DASH"
        | "INFINITE_VOID"
        | "ASTRAL_VOID"
        | "DRAGONS_BREATH"
        | "PURPLE_HOLLOW"
        | "DEAD_SUMMON"
        | "NUKE_VOID"
        | "MALEVOLENT_SHRINE"
        | "ABYSSAL_VOID"
        | "FROST_BLIZZARD"
        | "SAND_BURIAL"
        | "HOLY_SEAL"
        | "HEAL"
        | "EXCALIBUR"
        | "SPIRIT_BOMB"
        | "SERIOUS_PUNCH"
        | "RASENSHURIKEN"
        | "GETSUGA_TENSHO"
        | "BAJRANG_GUN"
        | "UNITED_STATES_OF_SMASH"
        | "AMATERASU"
        | "WATER_DRAGON_BULLET"
        | "KIRIN"
        | "ICE_AGE"
        | "PLANETARY_DEVASTATION"
        | "GALACTIC_SMASH"
        | "PALM_OF_BUDDHA";
    };

export type MotionTag =
  | "HOLD"
  | "PUSH"
  | "FLICK"
  | "SWIPE_LR"
  | "DROP"
  | "MERGE"
  | "SLAM"
  | "CLAW"
  | "SINK"
  | "CRUSH"
  | "CUP_UP"
  | "RAISE"
  | "JAB"
  | "SPIN"
  | "SLASH_DIAG"
  | "UPPERCUT"
  | "AIM"
  | "ROLL"
  | "FREEZE"
  | "IMPLODE"
  | "THRUST";

export type CompositeSignKey = `${Exclude<ExtendedPose, "NONE">}:${MotionTag}`;
export type WristSample = { x: number; y: number; z: number; t: number };

export interface WristMotionThresholds {
  pushDz: number;
  thrustDz: number;
  slashMin: number;
  swipeDx: number;
  verticalDy: number;
  rollMinFlips: number;
  rollMinPath: number;
  freezeMaxDelta: number;
  freezeMaxZAbs: number;
  clawMaxDz: number;
  clawMaxPath: number;
  spinMinPath: number;
  spinMinAngleRad: number;
}

export const DEFAULT_WRIST_THRESHOLDS: WristMotionThresholds = {
  pushDz: -0.09,
  thrustDz: -0.05,
  slashMin: 0.08,
  swipeDx: 0.11,
  verticalDy: 0.1,
  rollMinFlips: 2,
  rollMinPath: 0.14,
  freezeMaxDelta: 0.04,
  freezeMaxZAbs: 0.22,
  clawMaxDz: -0.035,
  clawMaxPath: 0.24,
  spinMinPath: 0.16,
  spinMinAngleRad: 1.6,
};

const dist = (a: Landmark, b: Landmark) =>
  Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0));

export function classifyHandPose(lm: Landmark[]): RawPose {
  if (!lm || lm.length < 21) return "NONE";
  const wrist = lm[0];
  const handSize = Math.max(0.001, dist(wrist, lm[9]));
  const isUp = (tip: number, pip: number) => dist(wrist, lm[tip]) > dist(wrist, lm[pip]) * 1.12;
  const thumbUp = dist(lm[17], lm[4]) > dist(lm[17], lm[3]) * 1.15;
  const indexUp = isUp(8, 6);
  const middleUp = isUp(12, 10);
  const ringUp = isUp(16, 14);
  const pinkyUp = isUp(20, 18);
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return dist(lm[8], lm[12]) / handSize < 0.22 ? "CROSSED" : "PEACE";
  }
  if (indexUp && pinkyUp && !middleUp && !ringUp) return "ROCK_ON";
  if (thumbUp && pinkyUp && !indexUp && !middleUp && !ringUp) return "SHAKA";
  if (indexUp && middleUp && ringUp && !pinkyUp) return "THREE_FINGERS";
  if (indexUp && !middleUp && !ringUp && !pinkyUp) return "INDEX_UP";
  if (thumbUp && indexUp && middleUp && ringUp && pinkyUp) return "OPEN_PALM";
  if (!indexUp && !middleUp && !ringUp && !pinkyUp) return "FIST";
  return "NONE";
}

export function classifyExtendedPose(lm: Landmark[]): ExtendedPose {
  if (!lm || lm.length < 21) return "NONE";
  const wrist = lm[0];
  const handSize = Math.max(0.001, dist(wrist, lm[9]));
  const isUp = (tip: number, pip: number) => dist(wrist, lm[tip]) > dist(wrist, lm[pip]) * 1.12;
  const thumbUp = dist(lm[17], lm[4]) > dist(lm[17], lm[3]) * 1.15;
  const indexUp = isUp(8, 6);
  const middleUp = isUp(12, 10);
  const ringUp = isUp(16, 14);
  const pinkyUp = isUp(20, 18);
  if (dist(lm[4], lm[8]) / handSize < 0.24 && middleUp && ringUp && pinkyUp) return "OK_PINCH";
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return dist(lm[8], lm[12]) / handSize < 0.22 ? "CROSSED" : "PEACE";
  }
  if (thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) return "GUN_L";
  if (thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) return "THUMBS_UP";
  if (indexUp && pinkyUp && !middleUp && !ringUp) return "ROCK_ON";
  if (thumbUp && pinkyUp && !indexUp && !middleUp && !ringUp) return "SHAKA";
  if (indexUp && middleUp && ringUp && !pinkyUp) return "THREE_FINGERS";
  if (indexUp && !middleUp && !ringUp && !pinkyUp) return "INDEX_UP";
  if (!indexUp && !middleUp && !ringUp && !pinkyUp) return "FIST";
  if (thumbUp && indexUp && middleUp && ringUp && pinkyUp) {
    if (lm[9].z !== undefined && wrist.z !== undefined && lm[9].z > wrist.z + 0.06) {
      return "PALM_DOWN";
    }
    return "OPEN_PALM";
  }
  return "NONE";
}

export const POSE_TO_SPELL: Record<Exclude<RawPose, "NONE">, SpellEvent> = {
  OPEN_PALM: { type: "SHIELD" },
  INDEX_UP: { type: "BOLT" },
  PEACE: { type: "FIREBALL" },
  SHAKA: { type: "DASH" },
  ROCK_ON: { type: "DRAGONS_BREATH" },
  THREE_FINGERS: { type: "PURPLE_HOLLOW" },
  FIST: { type: "EXCALIBUR" },
  CROSSED: { type: "INFINITE_VOID" },
};

export const BANK_POSE_SPELLS: Record<
  CastBank,
  Partial<Record<Exclude<ExtendedPose, "NONE">, SpellEvent>>
> = {
  CORE: {
    OPEN_PALM: { type: "SHIELD" },
    INDEX_UP: { type: "BOLT" },
    PEACE: { type: "FIREBALL" },
    SHAKA: { type: "DASH" },
    CROSSED: { type: "INFINITE_VOID" },
    ROCK_ON: { type: "DRAGONS_BREATH" },
    THREE_FINGERS: { type: "PURPLE_HOLLOW" },
    GUN_L: { type: "DEAD_SUMMON" },
    OK_PINCH: { type: "HOLY_SEAL" },
    PALM_DOWN: { type: "HEAL" },
  },
  ELEMENTAL: {
    PEACE: { type: "FROST_BLIZZARD" },
    FIST: { type: "SAND_BURIAL" },
    ROCK_ON: { type: "AMATERASU" },
    INDEX_UP: { type: "KIRIN" },
    OPEN_PALM: { type: "ICE_AGE" },
    THREE_FINGERS: { type: "WATER_DRAGON_BULLET" },
    CROSSED: { type: "ABYSSAL_VOID" },
    GUN_L: { type: "MALEVOLENT_SHRINE" },
  },
  ULTIMATE: {
    INDEX_UP: { type: "EXCALIBUR" },
    OPEN_PALM: { type: "SPIRIT_BOMB" },
    FIST: { type: "SERIOUS_PUNCH" },
    THREE_FINGERS: { type: "RASENSHURIKEN" },
    PEACE: { type: "GETSUGA_TENSHO" },
    THUMBS_UP: { type: "BAJRANG_GUN" },
    GUN_L: { type: "UNITED_STATES_OF_SMASH" },
    OK_PINCH: { type: "PLANETARY_DEVASTATION" },
    CROSSED: { type: "NUKE_VOID" },
    ROCK_ON: { type: "GALACTIC_SMASH" },
    PALM_DOWN: { type: "PALM_OF_BUDDHA" },
  },
};

export class GestureDebouncer<TPose extends string = RawPose> {
  private candidate: TPose | "NONE" = "NONE";
  private candidateSince = 0;
  private latchedPose: TPose | "NONE" = "NONE";
  private lastFireAt = 0;

  update(raw: TPose | "NONE", nowMs: number, holdMs = 300, globalCdMs = 350): TPose | "NONE" {
    if (raw !== this.candidate) {
      this.candidate = raw;
      this.candidateSince = nowMs;
      if (raw === "NONE") this.latchedPose = "NONE";
      return "NONE";
    }
    if (
      raw === "NONE" ||
      raw === this.latchedPose ||
      nowMs - this.lastFireAt < globalCdMs ||
      nowMs - this.candidateSince < holdMs
    ) {
      return "NONE";
    }
    this.latchedPose = raw;
    this.lastFireAt = nowMs;
    return raw;
  }

  reset() {
    this.candidate = "NONE";
    this.candidateSince = 0;
    this.latchedPose = "NONE";
  }
}

export class WristMotionBuffer {
  private readonly samples: WristSample[] = [];
  constructor(private readonly windowMs = 360, private readonly maxSamples = 14) {}

  push(landmarks: ReadonlyArray<Landmark> | undefined, nowMs: number): void {
    if (!landmarks || landmarks.length < 10) return;
    const w = landmarks[0];
    this.samples.push({
      x: Number.isFinite(w?.x) ? w.x : 0,
      y: Number.isFinite(w?.y) ? w.y : 0,
      z: Number.isFinite(w?.z) ? (w.z ?? 0) : 0,
      t: nowMs,
    });
    while (
      this.samples.length > this.maxSamples ||
      (this.samples.length > 1 && nowMs - this.samples[0].t > this.windowMs)
    ) {
      this.samples.shift();
    }
  }

  clear(): void {
    this.samples.length = 0;
  }

  getDelta(): { dx: number; dy: number; dz: number } {
    if (this.samples.length < 2) return { dx: 0, dy: 0, dz: 0 };
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const dz = last.z - first.z;
    const mag = Math.hypot(dx, dy) || 1;
    return {
      dx: Number((dx / mag).toFixed(3)),
      dy: Number((dy / mag).toFixed(3)),
      dz: Number((dz / (Math.abs(dz) || 1)).toFixed(3)),
    };
  }

  getTelemetry(): {
    dx: number;
    dy: number;
    dz: number;
    totalPath: number;
    spinRad: number;
    samples: number;
  } {
    if (this.samples.length < 2) {
      return { dx: 0, dy: 0, dz: 0, totalPath: 0, spinRad: 0, samples: this.samples.length };
    }
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const { totalPath, spinRad } = this.computePathAndSpin();
    return {
      dx: Number((last.x - first.x).toFixed(3)),
      dy: Number((last.y - first.y).toFixed(3)),
      dz: Number((last.z - first.z).toFixed(3)),
      totalPath: Number(totalPath.toFixed(3)),
      spinRad: Number(spinRad.toFixed(2)),
      samples: this.samples.length,
    };
  }

  private computePathAndSpin(): { totalPath: number; flips: number; spinRad: number } {
    let totalPath = 0;
    let flips = 0;
    let lastSign = 0;
    let spinRad = 0;
    let prevAngle: number | null = null;
    const cx = this.samples.reduce((a, s) => a + s.x, 0) / this.samples.length;
    const cy = this.samples.reduce((a, s) => a + s.y, 0) / this.samples.length;

    for (let i = 1; i < this.samples.length; i++) {
      const prev = this.samples[i - 1];
      const curr = this.samples[i];
      const stepDx = curr.x - prev.x;
      const stepDy = curr.y - prev.y;
      totalPath += Math.hypot(stepDx, stepDy);

      const sign = stepDx > 0.012 ? 1 : stepDx < -0.012 ? -1 : 0;
      if (sign !== 0) {
        if (lastSign !== 0 && sign !== lastSign) flips++;
        lastSign = sign;
      }

      const angle = Math.atan2(curr.y - cy, curr.x - cx);
      if (prevAngle !== null) {
        let diff = angle - prevAngle;
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        spinRad += diff;
      }
      prevAngle = angle;
    }

    return { totalPath, flips, spinRad };
  }

  detectMotion(
    pose: ExtendedPose,
    th: WristMotionThresholds = DEFAULT_WRIST_THRESHOLDS
  ): MotionTag {
    if (pose === "NONE" || this.samples.length < 4) return "HOLD";
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const dz = last.z - first.z;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    const az = Math.abs(dz);
    const { totalPath, flips, spinRad } = this.computePathAndSpin();

    if (pose === "OPEN_PALM" && dz < th.thrustDz && ax < 0.1 && ay < 0.1) return "THRUST";
    if (dz < th.pushDz && az > ax * 1.15 && az > ay * 1.15) {
      return pose === "FIST" ? "JAB" : "PUSH";
    }

    if (
      ax > th.slashMin &&
      ay > th.slashMin &&
      Math.min(ax, ay) / Math.max(ax, ay) >= 0.45 &&
      az < Math.max(ax, ay) * 0.9
    ) {
      return "SLASH_DIAG";
    }
    if (ax > th.swipeDx && ax > ay * 1.35) return "SWIPE_LR";

    if (ay > th.verticalDy && ay > ax * 1.25) {
      if (dy < 0) return pose === "GUN_L" ? "UPPERCUT" : "RAISE";
      if (pose === "FIST") return "CRUSH";
      if (pose === "GUN_L") return "DROP";
      if (pose === "PALM_DOWN") return "SINK";
      return "SLAM";
    }

    if (flips >= th.rollMinFlips && totalPath > th.rollMinPath && az < 0.09) return "ROLL";

    const isSteady =
      ax < th.freezeMaxDelta &&
      ay < th.freezeMaxDelta &&
      az < th.freezeMaxDelta &&
      totalPath < 0.11;

    if (isSteady && (pose === "PEACE" || pose === "INDEX_UP")) return "AIM";
    if (pose === "THREE_FINGERS" && dz < th.clawMaxDz && totalPath < th.clawMaxPath) return "CLAW";
    if (
      pose === "OK_PINCH" &&
      totalPath >= th.spinMinPath &&
      (Math.abs(spinRad) >= th.spinMinAngleRad || flips >= 2)
    ) {
      return "SPIN";
    }
    if (pose === "OPEN_PALM" && isSteady && Math.abs(last.z) < th.freezeMaxZAbs) return "FREEZE";

    if (pose === "PALM_DOWN") return "CUP_UP";
    if (pose === "THREE_FINGERS") return "MERGE";
    if (pose === "INDEX_UP") return "FLICK";
    if (pose === "OK_PINCH") return "IMPLODE";
    return "HOLD";
  }
}

export const SIGN_TO_SPELL: Partial<Record<CompositeSignKey, SpellEvent>> = {
  "OPEN_PALM:HOLD": { type: "SHIELD" },
  "PEACE:PUSH": { type: "FIREBALL" },
  "PEACE:HOLD": { type: "FIREBALL" },
  "INDEX_UP:FLICK": { type: "BOLT" },
  "INDEX_UP:HOLD": { type: "BOLT" },
  "SHAKA:SWIPE_LR": { type: "DASH" },
  "SHAKA:HOLD": { type: "DASH" },
  "CROSSED:HOLD": { type: "INFINITE_VOID" },
  "OPEN_PALM:RAISE": { type: "ASTRAL_VOID" },
  "ROCK_ON:PUSH": { type: "DRAGONS_BREATH" },
  "ROCK_ON:THRUST": { type: "DRAGONS_BREATH" },
  "THREE_FINGERS:MERGE": { type: "PURPLE_HOLLOW" },
  "THREE_FINGERS:HOLD": { type: "PURPLE_HOLLOW" },
  "GUN_L:DROP": { type: "DEAD_SUMMON" },
  "GUN_L:HOLD": { type: "DEAD_SUMMON" },
  "CROSSED:SLAM": { type: "NUKE_VOID" },
  "THREE_FINGERS:CLAW": { type: "MALEVOLENT_SHRINE" },
  "PALM_DOWN:SINK": { type: "ABYSSAL_VOID" },
  "OPEN_PALM:SWIPE_LR": { type: "FROST_BLIZZARD" },
  "FIST:CRUSH": { type: "SAND_BURIAL" },
  "OK_PINCH:HOLD": { type: "HOLY_SEAL" },
  "PALM_DOWN:CUP_UP": { type: "HEAL" },
  "PALM_DOWN:HOLD": { type: "HEAL" },
  "INDEX_UP:SLAM": { type: "EXCALIBUR" },
  "PALM_DOWN:RAISE": { type: "SPIRIT_BOMB" },
  "FIST:JAB": { type: "SERIOUS_PUNCH" },
  "OK_PINCH:SPIN": { type: "RASENSHURIKEN" },
  "PEACE:SLASH_DIAG": { type: "GETSUGA_TENSHO" },
  "THUMBS_UP:SLAM": { type: "BAJRANG_GUN" },
  "THUMBS_UP:HOLD": { type: "BAJRANG_GUN" },
  "GUN_L:UPPERCUT": { type: "UNITED_STATES_OF_SMASH" },
  "PEACE:AIM": { type: "AMATERASU" },
  "THREE_FINGERS:ROLL": { type: "WATER_DRAGON_BULLET" },
  "INDEX_UP:RAISE": { type: "KIRIN" },
  "OPEN_PALM:FREEZE": { type: "ICE_AGE" },
  "OK_PINCH:IMPLODE": { type: "PLANETARY_DEVASTATION" },
  "ROCK_ON:SLAM": { type: "GALACTIC_SMASH" },
  "OPEN_PALM:THRUST": { type: "PALM_OF_BUDDHA" },
  "ROCK_ON:SLASH_DIAG": { type: "DIMENSIONAL_SLASH", dx: 0.35, dy: 0.2 },
};

export function resolveCompositeSpell(
  pose: ExtendedPose | RawPose,
  motion: MotionTag
): SpellEvent | null {
  if (pose === "NONE") return null;
  return (
    SIGN_TO_SPELL[`${pose}:${motion}` as CompositeSignKey] ??
    SIGN_TO_SPELL[`${pose}:HOLD` as CompositeSignKey] ??
    null
  );
}