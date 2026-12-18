"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sky, Stars, Grid } from "@react-three/drei";
import * as THREE from "three";

export type DomainTheme = "void" | "astral" | "shrine" | "abyss" | null;
export type AimDelta = { dx: number; dy: number };

export type BotAttackKind =
  | "BOLT"
  | "FIREBALL"
  | "PURPLE_HOLLOW"
  | "DRAGONS_BREATH"
  | "FROST_BLIZZARD"
  | "SAND_BURIAL"
  | "HOLY_SEAL"
  | "DEAD_SUMMON"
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
  | "PALM_OF_BUDDHA"
  | "INFINITE_VOID"
  | "MALEVOLENT_SHRINE"
  | "NUKE_VOID";

export type BotShot = {
  id: number;
  spell: BotAttackKind;
  damage: number;
};

const BOT_ATTACK_POOL: { spell: BotAttackKind; damage: number; mode: "PROJECTILE" | "DIRECT" }[] = [
  { spell: "BOLT", damage: 12, mode: "PROJECTILE" },
  { spell: "FIREBALL", damage: 22, mode: "PROJECTILE" },
  { spell: "PURPLE_HOLLOW", damage: 34, mode: "PROJECTILE" },
  { spell: "DRAGONS_BREATH", damage: 18, mode: "DIRECT" },
  { spell: "FROST_BLIZZARD", damage: 15, mode: "DIRECT" },
  { spell: "SAND_BURIAL", damage: 19, mode: "DIRECT" },
  { spell: "HOLY_SEAL", damage: 24, mode: "DIRECT" },
  { spell: "DEAD_SUMMON", damage: 17, mode: "DIRECT" },
  { spell: "WATER_DRAGON_BULLET", damage: 24, mode: "DIRECT" },
  { spell: "AMATERASU", damage: 28, mode: "DIRECT" },
  { spell: "KIRIN", damage: 32, mode: "DIRECT" },
  { spell: "ICE_AGE", damage: 26, mode: "DIRECT" },
  { spell: "GETSUGA_TENSHO", damage: 27, mode: "DIRECT" },
  { spell: "RASENSHURIKEN", damage: 29, mode: "DIRECT" },
  { spell: "SERIOUS_PUNCH", damage: 35, mode: "DIRECT" },
  { spell: "EXCALIBUR", damage: 38, mode: "DIRECT" },
  { spell: "SPIRIT_BOMB", damage: 40, mode: "DIRECT" },
  { spell: "BAJRANG_GUN", damage: 42, mode: "DIRECT" },
  { spell: "UNITED_STATES_OF_SMASH", damage: 38, mode: "DIRECT" },
  { spell: "PLANETARY_DEVASTATION", damage: 36, mode: "DIRECT" },
  { spell: "GALACTIC_SMASH", damage: 44, mode: "DIRECT" },
  { spell: "PALM_OF_BUDDHA", damage: 42, mode: "DIRECT" },
  { spell: "INFINITE_VOID", damage: 14, mode: "DIRECT" },
  { spell: "MALEVOLENT_SHRINE", damage: 30, mode: "DIRECT" },
  { spell: "NUKE_VOID", damage: 38, mode: "DIRECT" },
];

type CastSnapshot = {
  seq: number;
  spell: string;
  origin: [number, number, number];
  target: [number, number, number];
  yaw: number;
  pitch: number;
};

type Props = {
  domainActive: boolean;
  domainTheme?: DomainTheme;
  slashAngle: number | null;
  thirdPerson: boolean;
  activeSpell?: string | null;
  spellSeq: number;
  dummyHp: number;
  dummyMaxHp: number;
  dummyHitFlash: boolean;
  botMode: boolean;
  matchOver: boolean;
  shieldActive: boolean;
  webcamAimEnabled?: boolean;
  aimDelta?: AimDelta | null;
  aimSeq?: number;
  onPointerLockChange?: (locked: boolean) => void;
  onAimHit?: (spellType: string, dmg: number, tag: string) => void;
  onBotFire?: (shot: BotShot) => void;
  onBotImpact?: (shot: BotShot, blocked: boolean) => void;
  onBotPhaseChange?: (label: string) => void;
};

const BOT_START_POS = new THREE.Vector3(0, 0, -10);
const BOT_HEIGHT_OFFSET = new THREE.Vector3(0, 1.35, 0);
const NON_DAMAGE_SPELLS = new Set(["SHIELD", "HEAL", "DASH"]);
const HEAVY_SPELLS = new Set([
  "NUKE_VOID",
  "GALACTIC_SMASH",
  "BAJRANG_GUN",
  "EXCALIBUR",
  "SPIRIT_BOMB",
  "PALM_OF_BUDDHA",
  "PURPLE_HOLLOW",
  "MALEVOLENT_SHRINE",
]);
const SHOCKWAVE_SPELLS = new Set([
  "NUKE_VOID",
  "GALACTIC_SMASH",
  "UNITED_STATES_OF_SMASH",
  "ICE_AGE",
  "BAJRANG_GUN",
  "SPIRIT_BOMB",
]);
const ARENA_BOUND = 70;

const SPELL_SPECS: Record<
  string,
  { dmg: number; radius: number; maxRange?: number; isProjectile?: boolean }
> = {
  FIREBALL: { dmg: 18, radius: 0.9, isProjectile: true },
  BOLT: { dmg: 12, radius: 0.75, isProjectile: true },
  PURPLE_HOLLOW: { dmg: 60, radius: 1.25, isProjectile: true },

  INFINITE_VOID: { dmg: 15, radius: 4.5, maxRange: 24 },
  ASTRAL_VOID: { dmg: 22, radius: 4.5, maxRange: 24 },
  ABYSSAL_VOID: { dmg: 25, radius: 4.5, maxRange: 24 },
  MALEVOLENT_SHRINE: { dmg: 55, radius: 4.8, maxRange: 24 },
  NUKE_VOID: { dmg: 85, radius: 4.8, maxRange: 24 },

  DIMENSIONAL_SLASH: { dmg: 45, radius: 1.25 },
  DRAGONS_BREATH: { dmg: 28, radius: 1.35 },
  DEAD_SUMMON: { dmg: 24, radius: 1.2 },
  FROST_BLIZZARD: { dmg: 20, radius: 1.3 },
  SAND_BURIAL: { dmg: 26, radius: 1.2 },
  HOLY_SEAL: { dmg: 38, radius: 1.2 },

  EXCALIBUR: { dmg: 95, radius: 1.35 },
  SPIRIT_BOMB: { dmg: 100, radius: 1.8 },
  SERIOUS_PUNCH: { dmg: 90, radius: 1.4 },
  RASENSHURIKEN: { dmg: 52, radius: 1.25 },
  GETSUGA_TENSHO: { dmg: 48, radius: 1.25 },
  BAJRANG_GUN: { dmg: 110, radius: 1.75 },
  UNITED_STATES_OF_SMASH: { dmg: 95, radius: 1.7 },
  AMATERASU: { dmg: 55, radius: 1.2 },
  WATER_DRAGON_BULLET: { dmg: 40, radius: 1.25 },
  KIRIN: { dmg: 75, radius: 1.3 },
  ICE_AGE: { dmg: 44, radius: 1.5 },
  PLANETARY_DEVASTATION: { dmg: 88, radius: 1.6 },
  GALACTIC_SMASH: { dmg: 115, radius: 1.8 },
  PALM_OF_BUDDHA: { dmg: 105, radius: 1.65 },
};

function createShuffledBotDeck() {
  const deck = BOT_ATTACK_POOL.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function isDirectAimHit(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  targetCenter: THREE.Vector3,
  radius: number,
  maxRange = 45
) {
  const toTarget = targetCenter.clone().sub(origin);
  const projLen = toTarget.dot(dir);
  if (projLen <= 0.5 || projLen > maxRange) return false;
  const closestPoint = origin.clone().addScaledVector(dir, projLen);
  return closestPoint.distanceTo(targetCenter) <= radius;
}

function computeAimTarget(origin: THREE.Vector3, dir: THREE.Vector3, maxRange = 18): THREE.Vector3 {
  if (dir.y < -0.04) {
    const t = THREE.MathUtils.clamp((0.2 - origin.y) / dir.y, 3, maxRange);
    return origin.clone().addScaledVector(dir, t);
  }
  return origin.clone().addScaledVector(dir, Math.min(12, maxRange));
}

function createRadialGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.28, "rgba(255,255,255,0.75)");
    grad.addColorStop(0.65, "rgba(255,255,255,0.18)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function SoftHaloSprite({
  position,
  color = "#fb923c",
  scale = 2.8,
  opacity = 0.85,
}: {
  position: [number, number, number];
  color?: string;
  scale?: number;
  opacity?: number;
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const matRef = useRef<THREE.SpriteMaterial>(null);
  const texRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    return () => {
      texRef.current?.dispose();
      texRef.current = null;
    };
  }, []);

  useFrame((state) => {
    if (!texRef.current) {
      texRef.current = createRadialGlowTexture();
      if (matRef.current) {
        matRef.current.map = texRef.current;
        matRef.current.needsUpdate = true;
      }
    }
    if (spriteRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 18) * 0.12;
      spriteRef.current.scale.setScalar(scale * pulse);
    }
  });

  return (
    <sprite ref={spriteRef} position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        ref={matRef}
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </sprite>
  );
}

function WizardCharacter({
  role,
  shieldActive = false,
  hitFlash = false,
  domainActive = false,
  activeSpell = null,
  spellSeq = 0,
  wandColor = "#38bdf8",
}: {
  role: "player" | "bot";
  shieldActive?: boolean;
  hitFlash?: boolean;
  domainActive?: boolean;
  activeSpell?: string | null;
  spellSeq?: number;
  wandColor?: string;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const wandTipRef = useRef<THREE.Mesh>(null);
  const castSwingRef = useRef(0);
  const lastSeqRef = useRef(spellSeq);

  useEffect(() => {
    if (spellSeq !== lastSeqRef.current) {
      lastSeqRef.current = spellSeq;
      castSwingRef.current = 1;
    }
  }, [spellSeq]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    castSwingRef.current = Math.max(0, castSwingRef.current - dt * 3.4);
    const swing = Math.sin(castSwingRef.current * Math.PI);

    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 3.2) * 0.06;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = -0.45 - swing * 1.35;
      rightArmRef.current.rotation.z = -0.15 + swing * 0.25;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = -0.25 + Math.sin(t * 2.5) * 0.08 - swing * 0.35;
    }
    if (wandTipRef.current) {
      const pulse = activeSpell ? 1.55 + Math.sin(t * 22) * 0.35 : 1 + Math.sin(t * 5) * 0.15;
      wandTipRef.current.scale.setScalar(pulse);
    }
  });

  const cloakColor = hitFlash
    ? "#ef4444"
    : role === "bot"
    ? domainActive
      ? "#4f46e5"
      : "#7c2d12"
    : shieldActive
    ? "#0284c7"
    : "#1e3a8a";

  const trimColor = role === "bot" ? "#fbbf24" : "#67e8f9";

  return (
    <group ref={rootRef}>
      <mesh position={[0, 1.05, 0]} castShadow>
        <coneGeometry args={[0.56, 1.35, 12]} />
        <meshStandardMaterial
          color={cloakColor}
          roughness={0.7}
          emissive={hitFlash ? "#dc2626" : domainActive && role === "bot" ? "#4338ca" : "#000000"}
          emissiveIntensity={hitFlash ? 1.4 : domainActive && role === "bot" ? 0.5 : 0}
        />
      </mesh>

      <mesh position={[0, 1.88, 0]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#f1c27d" roughness={0.65} />
      </mesh>

      <mesh position={[0, 2.22, -0.03]} rotation={[-0.12, 0, 0]}>
        <coneGeometry args={[0.44, 0.72, 12]} />
        <meshStandardMaterial color={cloakColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.05, 10, 24]} />
        <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={0.4} />
      </mesh>

      <group ref={leftArmRef} position={[-0.46, 1.45, 0]}>
        <mesh position={[0, -0.32, 0.12]} rotation={[0.35, 0, 0]}>
          <capsuleGeometry args={[0.09, 0.48, 6, 10]} />
          <meshStandardMaterial color={cloakColor} />
        </mesh>
      </group>

      <group ref={rightArmRef} position={[0.46, 1.45, 0]}>
        <mesh position={[0, -0.28, 0.18]} rotation={[0.55, 0, 0]}>
          <capsuleGeometry args={[0.09, 0.48, 6, 10]} />
          <meshStandardMaterial color={cloakColor} />
        </mesh>
        <mesh position={[0, -0.45, 0.78]} rotation={[Math.PI / 2.4, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 0.95, 8]} />
          <meshStandardMaterial color="#451a03" roughness={0.85} />
        </mesh>
        <mesh ref={wandTipRef} position={[0, -0.32, 1.26]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshBasicMaterial
            color={wandColor}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function AnimatedBeam({
  origin,
  forward,
  length = 16,
  coreColor = "#ffffff",
  glowColor = "#fef08a",
  duration = 0.75,
}: {
  origin: [number, number, number];
  forward: THREE.Vector3;
  length?: number;
  coreColor?: string;
  glowColor?: string;
  duration?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ageRef = useRef(0);

  const dir = useRef(forward.clone().normalize());
  const quat = useRef(new THREE.Quaternion());
  const mid = useRef(new THREE.Vector3());

  useEffect(() => {
    ageRef.current = 0;
    dir.current.copy(forward).normalize();
    quat.current.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.current);
    mid.current.set(origin[0], origin[1], origin[2]).addScaledVector(dir.current, length * 0.45);
  }, [origin, forward, length]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const t = Math.min(1, ageRef.current / duration);
    const snap = Math.min(1, t / 0.22);
    const easeSnap = 1 - Math.pow(1 - snap, 3);
    const fade = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;

    if (groupRef.current) {
      groupRef.current.position.copy(mid.current);
      groupRef.current.quaternion.copy(quat.current);
      groupRef.current.scale.set(easeSnap * fade, easeSnap, easeSnap * fade);
      groupRef.current.rotation.y += dt * 9;
    }
    if (glowMatRef.current) {
      glowMatRef.current.opacity = 0.85 * fade;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <cylinderGeometry args={[0.28, 0.45, length, 16]} />
        <meshBasicMaterial color={coreColor} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.85, 1.55, length, 20, 1, true]} />
        <meshBasicMaterial
          ref={glowMatRef}
          color={glowColor}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ShockwaveRing({
  target,
  color = "#38bdf8",
  maxScale = 7.5,
  duration = 0.7,
}: {
  target: [number, number, number];
  color?: string;
  maxScale?: number;
  duration?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ageRef = useRef(0);

  useEffect(() => {
    ageRef.current = 0;
  }, [target, color]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const t = Math.min(1, ageRef.current / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    if (meshRef.current) {
      meshRef.current.scale.setScalar(0.2 + eased * maxScale);
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.85;
    }
  });

  return (
    <mesh ref={meshRef} position={[target[0], 0.25, target[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.75, 1.0, 36]} />
      <meshBasicMaterial
        color={color}
        side={THREE.DoubleSide}
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function AdditiveGlowRing({
  position,
  quaternion,
  color = "#38bdf8",
  maxScale = 3.2,
  speed = 4.5,
}: {
  position: THREE.Vector3;
  quaternion?: THREE.Quaternion;
  color?: string;
  maxScale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const ageRef = useRef(0);

  useEffect(() => {
    ageRef.current = 0;
  }, [position, color]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    if (!ref.current) return;
    const t = Math.min(1, ageRef.current * (speed / maxScale));
    const s = THREE.MathUtils.lerp(0.35, maxScale, 1 - Math.pow(1 - t, 3));
    ref.current.scale.setScalar(s);
    ref.current.rotation.z += dt * 3.5;
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.max(0, (1 - t) * 0.85);
  });

  return (
    <mesh ref={ref} position={position} quaternion={quaternion}>
      <torusGeometry args={[1.1, 0.14, 12, 32]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function SlashEffect({
  angle,
  origin,
  yaw,
  pitch,
}: {
  angle: number;
  origin: [number, number, number];
  yaw: number;
  pitch: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const dirRef = useRef(new THREE.Vector3(0, 0, -1));

  useEffect(() => {
    const euler = new THREE.Euler(pitch, yaw, 0, "YXZ");
    dirRef.current.set(0, 0, -1).applyEuler(euler).normalize();
    if (ref.current) {
      ref.current.position.set(origin[0], origin[1], origin[2]).addScaledVector(dirRef.current, 2.5);
      ref.current.rotation.set(pitch, yaw, angle, "YXZ");
    }
  }, [angle, origin, yaw, pitch]);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.addScaledVector(dirRef.current, delta * 35);
  });

  return (
    <mesh ref={ref}>
      <planeGeometry args={[12, 0.18]} />
      <meshBasicMaterial
        color="#e0f2fe"
        side={THREE.DoubleSide}
        transparent
        opacity={0.92}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function NukeVoidEffect({ target }: { target: [number, number, number] }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    coreRef.current?.scale.setScalar(1);
    ringRef.current?.scale.setScalar(1);
  }, [target]);

  useFrame((_, delta) => {
    if (coreRef.current) {
      const s = Math.min(coreRef.current.scale.x + delta * 5, 4.5);
      coreRef.current.scale.setScalar(s);
    }
    if (ringRef.current) {
      const s = Math.min(ringRef.current.scale.x + delta * 9, 9);
      ringRef.current.scale.setScalar(s);
      ringRef.current.rotation.y += delta * 1.4;
    }
  });

  return (
    <group position={[target[0], Math.max(2.2, target[1] + 1.4), target[2]]}>
      <mesh ref={coreRef}>
        <sphereGeometry args={[1.4, 24, 24]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringRef}>
        <sphereGeometry args={[1.8, 20, 20]} />
        <meshBasicMaterial color="#18181b" wireframe transparent opacity={0.7} />
      </mesh>
      <SoftHaloSprite position={[0, 0, 0]} color="#ef4444" scale={6.5} opacity={0.75} />
    </group>
  );
}

function HealAuraEffect({ origin }: { origin: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.position.set(
      origin[0],
      origin[1] - 0.9 + ((state.clock.elapsedTime * 1.6) % 2.2),
      origin[2]
    );
    ref.current.rotation.z += delta * 2;
  });
  return (
    <mesh ref={ref} position={[origin[0], origin[1], origin[2]]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.2, 0.08, 12, 32]} />
      <meshBasicMaterial
        color="#4ade80"
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function ImpactSparks({
  origin,
  color = "#fb923c",
  count = 28,
}: {
  origin: [number, number, number];
  color?: string;
  count?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const ageRef = useRef(0);
  const dummyRef = useRef(new THREE.Object3D());
  const dirsRef = useRef<THREE.Vector3[]>([]);

  useEffect(() => {
    if (dirsRef.current.length !== count) {
      dirsRef.current = Array.from({ length: count }, () =>
        new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() * 0.9 + 0.1,
          Math.random() - 0.5
        ).normalize()
      );
    }
    ageRef.current = 0;
  }, [origin, color, count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const mesh = meshRef.current;
    const dirs = dirsRef.current;
    if (!mesh || dirs.length === 0) return;

    const t = Math.min(1, ageRef.current / 0.65);
    const scale = Math.max(0.001, (1 - t) * 0.24);
    for (let i = 0; i < count; i++) {
      const d = dirs[i];
      if (!d) continue;
      const dist = t * 7.5;
      dummyRef.current.position.set(
        origin[0] + d.x * dist,
        Math.max(0.05, origin[1] + d.y * dist - t * t * 3.2),
        origin[2] + d.z * dist
      );
      dummyRef.current.scale.setScalar(scale);
      dummyRef.current.updateMatrix();
      mesh.setMatrixAt(i, dummyRef.current.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[0.35, 0]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function UltimateSpellEffects({
  activeSpell,
  cast,
  botTarget,
}: {
  activeSpell?: string | null;
  cast: CastSnapshot | null;
  botTarget: [number, number, number];
}) {
  if (!activeSpell || !cast) return null;

  const target = cast.target;
  const targetVec = new THREE.Vector3(...target);
  const origin = new THREE.Vector3(...cast.origin);
  const euler = new THREE.Euler(cast.pitch, cast.yaw, 0, "YXZ");
  const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler).normalize();

  const coneMid = origin.clone().addScaledVector(forward, 6.5);
  const arcPos = origin.clone().addScaledVector(forward, 4.5);
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), forward);

  return (
    <>
      {activeSpell === "EXCALIBUR" && (
        <>
          <AnimatedBeam
            key={`beam-excalibur-${cast.seq}`}
            origin={cast.origin}
            forward={forward}
            length={16}
            coreColor="#ffffff"
            glowColor="#fef08a"
          />
          <AdditiveGlowRing position={targetVec} quaternion={beamQuat} color="#fef08a" maxScale={3.5} />
        </>
      )}

      {activeSpell === "SPIRIT_BOMB" && (
        <>
          <mesh position={[target[0], target[1] + 5.5, target[2]]}>
            <sphereGeometry args={[3.4, 24, 24]} />
            <meshBasicMaterial
              color="#38bdf8"
              wireframe
              transparent
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <SoftHaloSprite position={[target[0], target[1] + 5.5, target[2]]} color="#38bdf8" scale={8.2} opacity={0.7} />
          <AdditiveGlowRing position={targetVec} color="#38bdf8" maxScale={4.2} />
        </>
      )}

      {activeSpell === "SERIOUS_PUNCH" && (
        <>
          <mesh position={arcPos} quaternion={beamQuat}>
            <torusGeometry args={[3.2, 0.25, 12, 32]} />
            <meshBasicMaterial color="#f8fafc" blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <AdditiveGlowRing position={arcPos} quaternion={beamQuat} color="#f8fafc" maxScale={3.0} />
        </>
      )}

      {activeSpell === "RASENSHURIKEN" && (
        <mesh position={arcPos} quaternion={beamQuat}>
          <cylinderGeometry args={[2.6, 2.6, 0.2, 8]} />
          <meshBasicMaterial
            color="#e0f2fe"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {activeSpell === "GETSUGA_TENSHO" && (
        <mesh position={arcPos} rotation={[cast.pitch, cast.yaw, 0.4]}>
          <torusGeometry args={[2.2, 0.32, 12, 24, Math.PI]} />
          <meshBasicMaterial color="#0284c7" blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      )}

      {activeSpell === "BAJRANG_GUN" && (
        <>
          <mesh position={[target[0], target[1] + 3.5, target[2]]}>
            <boxGeometry args={[6.5, 6.5, 6.5]} />
            <meshStandardMaterial color="#1e293b" emissive="#facc15" emissiveIntensity={1.4} />
          </mesh>
          <AdditiveGlowRing position={targetVec} color="#facc15" maxScale={4.4} />
        </>
      )}

      {activeSpell === "UNITED_STATES_OF_SMASH" && (
        <mesh position={[target[0], 0.4, target[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 7.5, 32]} />
          <meshBasicMaterial
            color="#fde68a"
            side={THREE.DoubleSide}
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {activeSpell === "AMATERASU" && (
        <mesh position={[botTarget[0], 2.2, botTarget[2]]}>
          <coneGeometry args={[2.2, 4.8, 12]} />
          <meshBasicMaterial color="#09090b" />
        </mesh>
      )}

      {activeSpell === "WATER_DRAGON_BULLET" && (
        <mesh position={coneMid} quaternion={beamQuat}>
          <cylinderGeometry args={[0.4, 1.8, 11, 16, 1, true]} />
          <meshBasicMaterial
            color="#0ea5e9"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {activeSpell === "KIRIN" && (
        <AnimatedBeam
          key={`beam-kirin-${cast.seq}`}
          origin={[target[0], target[1] + 18, target[2]]}
          forward={new THREE.Vector3(0, -1, 0)}
          length={18}
          coreColor="#ffffff"
          glowColor="#7dd3fc"
        />
      )}

      {activeSpell === "ICE_AGE" && (
        <mesh position={[target[0], 0.15, target[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[11, 32]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.55} />
        </mesh>
      )}

      {activeSpell === "PLANETARY_DEVASTATION" && (
        <mesh position={[target[0], target[1] + 3.0, target[2]]}>
          <dodecahedronGeometry args={[3.6, 1]} />
          <meshStandardMaterial color="#57534e" roughness={0.95} />
        </mesh>
      )}

      {activeSpell === "GALACTIC_SMASH" && (
        <group position={[target[0], Math.max(2.0, target[1] + 1.0), target[2]]}>
          <mesh>
            <icosahedronGeometry args={[3.2, 2]} />
            <meshBasicMaterial
              color="#a855f7"
              wireframe
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.5, 8.5, 36]} />
            <meshBasicMaterial
              color="#38bdf8"
              side={THREE.DoubleSide}
              transparent
              opacity={0.65}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {activeSpell === "PALM_OF_BUDDHA" && (
        <group position={[target[0], Math.max(3.5, target[1] + 2.5), target[2]]} rotation={[0, cast.yaw, 0]}>
          <mesh>
            <boxGeometry args={[7.5, 8.5, 1.1]} />
            <meshStandardMaterial color="#f59e0b" emissive="#fbbf24" emissiveIntensity={1.25} />
          </mesh>
          <mesh position={[0, 4.6, -0.6]}>
            <torusGeometry args={[3.8, 0.22, 14, 36]} />
            <meshBasicMaterial color="#fef08a" blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      )}
    </>
  );
}

function DomainAtmosphere({ theme }: { theme: DomainTheme }) {
  const domeRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const palette =
    theme === "shrine"
      ? { bg: "#1a0307", dome: "#991b1b", starColor: "#fca5a5" }
      : theme === "astral"
      ? { bg: "#09021f", dome: "#7e22ce", starColor: "#e9d5ff" }
      : theme === "abyss"
      ? { bg: "#010b0d", dome: "#0f766e", starColor: "#5eead4" }
      : { bg: "#030014", dome: "#1e1b4b", starColor: "#c7d2fe" };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (domeRef.current) domeRef.current.rotation.y += dt * 0.08;
    if (lightRef.current) {
      lightRef.current.intensity = 2.8 + Math.sin(state.clock.elapsedTime * 3.5) * 0.8;
    }
  });

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <Stars radius={120} depth={60} count={7000} factor={4} saturation={0.5} fade />
      <mesh ref={domeRef}>
        <sphereGeometry args={[65, 32, 32]} />
        <meshBasicMaterial color={palette.dome} wireframe transparent opacity={0.28} side={THREE.BackSide} />
      </mesh>
      <ambientLight intensity={0.45} color={palette.starColor} />
      <pointLight ref={lightRef} position={[0, 8, -10]} intensity={3} color={palette.dome} />
    </>
  );
}

function ArenaContent({
  domainActive,
  domainTheme,
  slashAngle,
  thirdPerson,
  activeSpell,
  spellSeq,
  dummyHp,
  dummyMaxHp,
  dummyHitFlash,
  botMode,
  matchOver,
  shieldActive,
  webcamAimEnabled = false,
  aimDelta = null,
  aimSeq = 0,
  onPointerLockChange,
  onAimHit,
  onBotFire,
  onBotImpact,
  onBotPhaseChange,
}: Props) {
  const { gl } = useThree();
  const keysRef = useRef<Record<string, boolean>>({});
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 3));
  const playerVelYRef = useRef(0);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const playerGroupRef = useRef<THREE.Group>(null);
  const fpsWandRef = useRef<THREE.Group>(null);
  const fpsCastSwingRef = useRef(0);
  const projectileRef = useRef<THREE.Mesh>(null);
  const projActiveRef = useRef(false);
  const projHitRef = useRef(false);
  const projSpellRef = useRef<string | null>(null);
  const projVelRef = useRef(new THREE.Vector3());
  const activeBotShotRef = useRef<BotShot | null>(null);
  const botClearTimerRef = useRef<number | null>(null);

  const aimDeltaQueueRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const smoothAimVelRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: 0 });

  const shakeIntensityRef = useRef(0);
  const fovKickRef = useRef(0);
  const baseFovRef = useRef(70);

  const [castSnapshot, setCastSnapshot] = useState<CastSnapshot | null>(null);
  const [botHudPos, setBotHudPos] = useState<[number, number, number]>([0, 0, -10]);
  const [botCastSnapshot, setBotCastSnapshot] = useState<CastSnapshot | null>(null);
  const [botActiveSpell, setBotActiveSpell] = useState<BotAttackKind | null>(null);

  const resolvedTheme: DomainTheme = domainActive ? domainTheme ?? "void" : null;

  const botGroupRef = useRef<THREE.Group>(null);
  const botPosRef = useRef(BOT_START_POS.clone());
  const botProjRef = useRef<THREE.Mesh>(null);
  const botProjActiveRef = useRef(false);
  const botProjVelRef = useRef(new THREE.Vector3());
  const botShotIdRef = useRef(0);
  const botHudSyncRef = useRef(0);
  const botDeckRef = useRef(createShuffledBotDeck());
  const botDeckIndexRef = useRef(0);
  const botPendingAttackRef = useRef(BOT_ATTACK_POOL[0]);
  const botLastSpellSeqRef = useRef(0);
  const botEvadeCdRef = useRef(0);
  const botStateRef = useRef({
    phase: "STRAFE" as "STRAFE" | "TELEGRAPH" | "RECOVER",
    pattern: "ORBIT" as "ORBIT" | "ZIGZAG" | "RETREAT",
    timer: 1.6,
    dir: 1 as 1 | -1,
    nextSpell: "BOLT" as BotAttackKind,
  });

  const getBotCenter = useCallback(() => botPosRef.current.clone().add(BOT_HEIGHT_OFFSET), []);

  const triggerBotImpactWithFx = useCallback(
    (shot: BotShot, blocked: boolean) => {
      shakeIntensityRef.current = Math.max(shakeIntensityRef.current, blocked ? 0.16 : 0.34);
      fovKickRef.current = Math.max(fovKickRef.current, blocked ? 2.5 : 6.0);
      onBotImpact?.(shot, blocked);
    },
    [onBotImpact]
  );

  useEffect(() => {
    if (!webcamAimEnabled || !aimDelta || !aimSeq) return;
    aimDeltaQueueRef.current.dx += aimDelta.dx;
    aimDeltaQueueRef.current.dy += aimDelta.dy;
  }, [webcamAimEnabled, aimDelta, aimSeq]);

  useEffect(() => {
    return () => {
      if (botClearTimerRef.current !== null) {
        window.clearTimeout(botClearTimerRef.current);
        botClearTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!matchOver) {
      if (botClearTimerRef.current !== null) {
        window.clearTimeout(botClearTimerRef.current);
        botClearTimerRef.current = null;
      }
      botPosRef.current.copy(BOT_START_POS);
      botProjActiveRef.current = false;
      activeBotShotRef.current = null;
      botDeckRef.current = createShuffledBotDeck();
      botDeckIndexRef.current = 0;
      botPendingAttackRef.current = botDeckRef.current[0];
      botLastSpellSeqRef.current = 0;
      botEvadeCdRef.current = 0;
      botStateRef.current.phase = "STRAFE";
      botStateRef.current.pattern = "ORBIT";
      botStateRef.current.timer = 1.6;
      botStateRef.current.dir = 1;
      botStateRef.current.nextSpell = botPendingAttackRef.current.spell;
      queueMicrotask(() => {
        setBotHudPos([BOT_START_POS.x, BOT_START_POS.y, BOT_START_POS.z]);
        setBotCastSnapshot(null);
        setBotActiveSpell(null);
      });
      if (botGroupRef.current) botGroupRef.current.position.copy(botPosRef.current);
      if (botProjRef.current) botProjRef.current.visible = false;
    }
  }, [matchOver]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== gl.domElement) return;
      yawRef.current -= e.movementX * 0.0022;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - e.movementY * 0.0022,
        -Math.PI / 3,
        Math.PI / 3
      );
    };
    const onLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === gl.domElement);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("pointerlockchange", onLockChange);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onLockChange);
    };
  }, [gl.domElement, onPointerLockChange]);

  useEffect(() => {
    if (!activeSpell || spellSeq === 0) return;

    fpsCastSwingRef.current = 1;

    if (HEAVY_SPELLS.has(activeSpell)) {
      shakeIntensityRef.current = Math.max(shakeIntensityRef.current, 0.42);
      fovKickRef.current = Math.max(fovKickRef.current, 8.5);
    } else if (!NON_DAMAGE_SPELLS.has(activeSpell)) {
      shakeIntensityRef.current = Math.max(shakeIntensityRef.current, 0.14);
      fovKickRef.current = Math.max(fovKickRef.current, 3.0);
    }

    const yaw = yawRef.current;
    const pitch = pitchRef.current;
    const euler = new THREE.Euler(pitch, yaw, 0, "YXZ");
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler).normalize();
    const flatForward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const flatRight = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    if (activeSpell === "DASH") {
      const keys = keysRef.current;
      const dashDir = new THREE.Vector3();
      if (keys["KeyW"] || keys["ArrowUp"]) dashDir.add(flatForward);
      if (keys["KeyS"] || keys["ArrowDown"]) dashDir.sub(flatForward);
      if (keys["KeyD"] || keys["ArrowRight"]) dashDir.add(flatRight);
      if (keys["KeyA"] || keys["ArrowLeft"]) dashDir.sub(flatRight);
      if (dashDir.lengthSq() === 0) dashDir.copy(flatForward);
      dashDir.normalize();

      playerPosRef.current.addScaledVector(dashDir, 5.5);
      playerPosRef.current.x = THREE.MathUtils.clamp(playerPosRef.current.x, -ARENA_BOUND, ARENA_BOUND);
      playerPosRef.current.z = THREE.MathUtils.clamp(playerPosRef.current.z, -ARENA_BOUND, ARENA_BOUND);
      return;
    }

    const origin = playerPosRef.current.clone().add(new THREE.Vector3(0, 1.5, 0));
    const target = computeAimTarget(origin, forward);

    setCastSnapshot({
      seq: spellSeq,
      spell: activeSpell,
      origin: [origin.x, origin.y, origin.z],
      target: [target.x, target.y, target.z],
      yaw,
      pitch,
    });

    if (NON_DAMAGE_SPELLS.has(activeSpell)) return;

    const spec = SPELL_SPECS[activeSpell];
    if (!spec) return;

    if (spec.isProjectile) {
      const speed = activeSpell === "PURPLE_HOLLOW" ? 55 : activeSpell === "BOLT" ? 42 : 26;
      projVelRef.current.copy(forward).multiplyScalar(speed);
      projActiveRef.current = true;
      projHitRef.current = false;
      projSpellRef.current = activeSpell;
      if (projectileRef.current) {
        projectileRef.current.position.copy(origin).addScaledVector(forward, 1.6);
      }
      return;
    }

    if (isDirectAimHit(origin, forward, getBotCenter(), spec.radius, spec.maxRange)) {
      onAimHit?.(activeSpell, spec.dmg, activeSpell.replaceAll("_", " "));
    }
  }, [activeSpell, spellSeq, getBotCenter, onAimHit]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;
    const keys = keysRef.current;

    if (webcamAimEnabled && !matchOver) {
      const deadzone = 0.004;
      const qx = Math.abs(aimDeltaQueueRef.current.dx) > deadzone ? aimDeltaQueueRef.current.dx : 0;
      const qy = Math.abs(aimDeltaQueueRef.current.dy) > deadzone ? aimDeltaQueueRef.current.dy : 0;
      aimDeltaQueueRef.current.dx = 0;
      aimDeltaQueueRef.current.dy = 0;

      const yawSensitivity = 3.2;
      const pitchSensitivity = 2.4;
      const targetYawVel = -qx * yawSensitivity;
      const targetPitchVel = -qy * pitchSensitivity;

      const blend = 1 - Math.exp(-14 * dt);
      smoothAimVelRef.current.yaw = THREE.MathUtils.lerp(smoothAimVelRef.current.yaw, targetYawVel, blend);
      smoothAimVelRef.current.pitch = THREE.MathUtils.lerp(smoothAimVelRef.current.pitch, targetPitchVel, blend);

      yawRef.current += smoothAimVelRef.current.yaw;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + smoothAimVelRef.current.pitch,
        -Math.PI / 3,
        Math.PI / 3
      );
    } else {
      aimDeltaQueueRef.current.dx = 0;
      aimDeltaQueueRef.current.dy = 0;
      smoothAimVelRef.current.yaw = 0;
      smoothAimVelRef.current.pitch = 0;
    }

    const moveSpeed = 11;
    const forward = new THREE.Vector3(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    const right = new THREE.Vector3(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    const move = new THREE.Vector3();

    if (botMode && !matchOver) {
      const bot = botStateRef.current;

      if (domainActive) {
        onBotPhaseChange?.("BOT FROZEN (Domain)");
      } else {
        bot.timer -= dt;

        if (botEvadeCdRef.current > 0) {
          botEvadeCdRef.current = Math.max(0, botEvadeCdRef.current - dt);
        }
        if (spellSeq !== botLastSpellSeqRef.current) {
          botLastSpellSeqRef.current = spellSeq;
          if (botEvadeCdRef.current <= 0 && bot.phase !== "TELEGRAPH") {
            bot.dir = (bot.dir * -1) as 1 | -1;
            botPosRef.current.x = THREE.MathUtils.clamp(
              botPosRef.current.x + bot.dir * 2.4,
              -ARENA_BOUND + 4,
              ARENA_BOUND - 4
            );
            botEvadeCdRef.current = 1.8;
          }
        }

        if (bot.phase === "STRAFE") {
          const toBot = botPosRef.current.clone().sub(playerPosRef.current);
          toBot.y = 0;
          const dist = Math.max(0.001, toBot.length());
          const radialDir = toBot.clone().divideScalar(dist);
          const tangentDir = new THREE.Vector3(-radialDir.z, 0, radialDir.x).multiplyScalar(bot.dir);

          const desiredRadius =
            bot.pattern === "ZIGZAG" ? 7.5 : bot.pattern === "RETREAT" ? 18 : 12.5;
          const radialPush = THREE.MathUtils.clamp((desiredRadius - dist) * 0.65, -4.5, 4.5);
          const zig = bot.pattern === "ZIGZAG" ? Math.sin(state.clock.elapsedTime * 7) * 3.2 : 0;

          botPosRef.current.addScaledVector(tangentDir, 4.6 * dt);
          botPosRef.current.addScaledVector(radialDir, (radialPush + zig) * dt);
          botPosRef.current.x = THREE.MathUtils.clamp(
            botPosRef.current.x,
            -ARENA_BOUND + 4,
            ARENA_BOUND - 4
          );
          botPosRef.current.z = THREE.MathUtils.clamp(
            botPosRef.current.z,
            -ARENA_BOUND + 4,
            ARENA_BOUND - 4
          );

          onBotPhaseChange?.(`BOT: ${bot.pattern}`);
          if (bot.timer <= 0) {
            const deck = botDeckRef.current;
            const nextAttack = deck[botDeckIndexRef.current % deck.length];
            botDeckIndexRef.current += 1;
            botPendingAttackRef.current = nextAttack;
            bot.nextSpell = nextAttack.spell;
            bot.phase = "TELEGRAPH";
            bot.timer = 0.85;
          }
        } else if (bot.phase === "TELEGRAPH") {
          onBotPhaseChange?.(`BOT CHARGING: ${bot.nextSpell}`);
          if (bot.timer <= 0) {
            const attack = botPendingAttackRef.current;
            const origin = botPosRef.current.clone().add(new THREE.Vector3(0, 1.4, 0));
            const target = playerPosRef.current.clone().add(new THREE.Vector3(0, 1.4, 0));
            const dir = target.clone().sub(origin).normalize();

            botShotIdRef.current += 1;
            const shot: BotShot = {
              id: botShotIdRef.current,
              spell: attack.spell,
              damage: attack.damage,
            };
            onBotFire?.(shot);

            if (attack.mode === "PROJECTILE") {
              const speed = attack.spell === "PURPLE_HOLLOW" ? 32 : attack.spell === "FIREBALL" ? 18 : 24;
              botProjVelRef.current.copy(dir).multiplyScalar(speed);
              botProjActiveRef.current = true;
              activeBotShotRef.current = shot;
              if (botProjRef.current) {
                botProjRef.current.position.copy(origin);
                botProjRef.current.visible = true;
              }
            } else {
              const botYaw = Math.atan2(-dir.x, -dir.z);
              const botPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
              setBotActiveSpell(attack.spell);
              setBotCastSnapshot({
                seq: botShotIdRef.current,
                spell: attack.spell,
                origin: [origin.x, origin.y, origin.z],
                target: [target.x, target.y, target.z],
                yaw: botYaw,
                pitch: botPitch,
              });
              if (botClearTimerRef.current !== null) {
                window.clearTimeout(botClearTimerRef.current);
              }
              botClearTimerRef.current = window.setTimeout(() => {
                setBotActiveSpell(null);
                setBotCastSnapshot(null);
              }, 1100);
              const distToPlayer = origin.distanceTo(playerPosRef.current);
              if (distToPlayer <= 30) {
                triggerBotImpactWithFx(shot, shieldActive);
              }
            }

            bot.phase = "RECOVER";
            bot.timer = 1.4;
          }
        } else {
          onBotPhaseChange?.("BOT: Recovering");
          if (bot.timer <= 0) {
            const patterns: ("ORBIT" | "ZIGZAG" | "RETREAT")[] = ["ORBIT", "ZIGZAG", "RETREAT"];
            bot.pattern = patterns[(patterns.indexOf(bot.pattern) + 1) % patterns.length];
            if (Math.random() < 0.45) bot.dir = (bot.dir * -1) as 1 | -1;
            bot.phase = "STRAFE";
            bot.timer = 1.8;
          }
        }
      }

      if (botGroupRef.current) {
        botGroupRef.current.position.copy(botPosRef.current);
        const faceDir = playerPosRef.current.clone().sub(botPosRef.current);
        if (faceDir.lengthSq() > 0.001) {
          botGroupRef.current.rotation.y = Math.atan2(-faceDir.x, -faceDir.z);
        }
      }

      botHudSyncRef.current += dt;
      if (botHudSyncRef.current >= 0.08) {
        botHudSyncRef.current = 0;
        setBotHudPos([botPosRef.current.x, botPosRef.current.y, botPosRef.current.z]);
      }
    }

    if (botProjRef.current && botProjActiveRef.current) {
      botProjRef.current.position.addScaledVector(botProjVelRef.current, dt);
      botProjRef.current.rotation.y += dt * 10;
      const playerCenter = playerPosRef.current.clone().add(new THREE.Vector3(0, 1.4, 0));
      const distToPlayer = botProjRef.current.position.distanceTo(playerCenter);

      if (distToPlayer < 1.35) {
        const shot = activeBotShotRef.current;
        botProjActiveRef.current = false;
        botProjRef.current.visible = false;
        activeBotShotRef.current = null;
        if (shot) {
          triggerBotImpactWithFx(shot, shieldActive);
        }
      } else if (botProjRef.current.position.distanceTo(botPosRef.current) > 95) {
        botProjActiveRef.current = false;
        botProjRef.current.visible = false;
        activeBotShotRef.current = null;
      }
    }

    if (keys["KeyW"] || keys["ArrowUp"]) move.add(forward);
    if (keys["KeyS"] || keys["ArrowDown"]) move.sub(forward);
    if (keys["KeyD"] || keys["ArrowRight"]) move.add(right);
    if (keys["KeyA"] || keys["ArrowLeft"]) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(moveSpeed * dt);
      playerPosRef.current.add(move);
      playerPosRef.current.x = THREE.MathUtils.clamp(playerPosRef.current.x, -ARENA_BOUND, ARENA_BOUND);
      playerPosRef.current.z = THREE.MathUtils.clamp(playerPosRef.current.z, -ARENA_BOUND, ARENA_BOUND);
    }

    if (keys["Space"] && playerPosRef.current.y <= 0.01) {
      playerVelYRef.current = 7.5;
    }
    playerVelYRef.current -= 20 * dt;
    playerPosRef.current.y = Math.max(0, playerPosRef.current.y + playerVelYRef.current * dt);
    if (playerPosRef.current.y === 0) playerVelYRef.current = 0;

    if (thirdPerson) {
      const back = new THREE.Vector3(Math.sin(yawRef.current), 0, Math.cos(yawRef.current));
      const desiredCam = playerPosRef.current
        .clone()
        .add(new THREE.Vector3(0, 2.8, 0))
        .addScaledVector(back, 6.5);
      cam.position.lerp(desiredCam, 1 - Math.exp(-10 * dt));
      cam.lookAt(playerPosRef.current.x, playerPosRef.current.y + 1.4, playerPosRef.current.z);
    } else {
      cam.position.set(
        playerPosRef.current.x,
        playerPosRef.current.y + 1.7,
        playerPosRef.current.z
      );
      cam.rotation.order = "YXZ";
      cam.rotation.y = yawRef.current;
      cam.rotation.x = pitchRef.current;
      cam.rotation.z = 0;
    }

    if (cam instanceof THREE.PerspectiveCamera) {
      fovKickRef.current = THREE.MathUtils.lerp(fovKickRef.current, 0, 1 - Math.exp(-9 * dt));
      const targetFov = baseFovRef.current + fovKickRef.current;
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }

    if (shakeIntensityRef.current > 0.005) {
      const mag = shakeIntensityRef.current;
      cam.position.x += (Math.random() * 2 - 1) * mag;
      cam.position.y += (Math.random() * 2 - 1) * mag;
      shakeIntensityRef.current = Math.max(0, mag * Math.exp(-7.5 * dt) - dt * 0.08);
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.copy(playerPosRef.current);
      playerGroupRef.current.rotation.y = yawRef.current;
    }

    fpsCastSwingRef.current = Math.max(0, fpsCastSwingRef.current - dt * 3.8);
    if (fpsWandRef.current && !thirdPerson) {
      const swing = Math.sin(fpsCastSwingRef.current * Math.PI);
      const offset = new THREE.Vector3(0.38, -0.34 - swing * 0.08, -0.78 - swing * 0.22);
      const camQuat = new THREE.Quaternion().setFromEuler(cam.rotation);
      offset.applyQuaternion(camQuat);
      fpsWandRef.current.position.copy(cam.position).add(offset);
      fpsWandRef.current.quaternion.copy(camQuat);
      fpsWandRef.current.rotateX(0.32 + swing * 0.75);
    }

    if (projectileRef.current && projActiveRef.current) {
      projectileRef.current.position.addScaledVector(projVelRef.current, dt);
      projectileRef.current.rotation.y += dt * 10;
      projectileRef.current.rotation.z += dt * 6;
      const pos = projectileRef.current.position;
      const spell = projSpellRef.current;
      const spec = spell ? SPELL_SPECS[spell] : undefined;

      if (!projHitRef.current && spec && pos.distanceTo(getBotCenter()) <= spec.radius) {
        projHitRef.current = true;
        projActiveRef.current = false;
        onAimHit?.(spell!, spec.dmg, spell!.replaceAll("_", " "));
      } else if (pos.distanceTo(playerPosRef.current) > 105) {
        projActiveRef.current = false;
      }
    }
  });

  const hpRatio = Math.max(0, dummyHp / dummyMaxHp);
  const sandOffsets: [number, number, number][] = [
    [1.8, 1.8, 0],
    [-1.8, 1.8, 0],
    [0, 1.8, 1.8],
    [0, 1.8, -1.8],
  ];

  const castOriginVec = castSnapshot ? new THREE.Vector3(...castSnapshot.origin) : new THREE.Vector3(0, 1.5, 3);
  const castEuler = castSnapshot
    ? new THREE.Euler(castSnapshot.pitch, castSnapshot.yaw, 0, "YXZ")
    : new THREE.Euler(0, 0, 0, "YXZ");
  const castForward = new THREE.Vector3(0, 0, -1).applyEuler(castEuler).normalize();
  const castQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), castForward);

  const botCastOriginVec = botCastSnapshot
    ? new THREE.Vector3(...botCastSnapshot.origin)
    : new THREE.Vector3(0, 1.4, -10);
  const botCastEuler = botCastSnapshot
    ? new THREE.Euler(botCastSnapshot.pitch, botCastSnapshot.yaw, 0, "YXZ")
    : new THREE.Euler(0, 0, 0, "YXZ");
  const botCastForward = new THREE.Vector3(0, 0, -1).applyEuler(botCastEuler).normalize();
  const botCastQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    botCastForward
  );

  const projVisible =
    activeSpell === "FIREBALL" || activeSpell === "BOLT" || activeSpell === "PURPLE_HOLLOW";
  const projColor =
    activeSpell === "PURPLE_HOLLOW"
      ? "#c026d3"
      : activeSpell === "FIREBALL"
      ? "#fb923c"
      : "#7dd3fc";

  return (
    <>
      {resolvedTheme ? (
        <DomainAtmosphere theme={resolvedTheme} />
      ) : (
        <>
          <Sky sunPosition={[10, 20, 10]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 20, 10]} intensity={1.2} />
        </>
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          color={
            resolvedTheme === "shrine"
              ? "#2a080c"
              : resolvedTheme === "astral"
              ? "#170b3b"
              : resolvedTheme === "abyss"
              ? "#041f24"
              : resolvedTheme === "void"
              ? "#0f172a"
              : "#2f5d34"
          }
        />
      </mesh>
      <Grid args={[160, 160]} cellColor="#1e293b" sectionColor="#334155" fadeDistance={95} />

      {[
        [-10, -8],
        [10, -8],
        [-14, -18],
        [14, -18],
        [-28, -28],
        [28, -28],
        [-32, 16],
        [32, 16],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.5, 0.7, 5]} />
            <meshStandardMaterial color="#5c4033" />
          </mesh>
          <mesh position={[0, 6, 0]}>
            <coneGeometry args={[2.5, 5, 8]} />
            <meshStandardMaterial
              color={
                resolvedTheme === "shrine"
                  ? "#450a0a"
                  : resolvedTheme === "astral"
                  ? "#3b0764"
                  : resolvedTheme === "abyss"
                  ? "#083344"
                  : resolvedTheme === "void"
                  ? "#312e81"
                  : "#14532d"
              }
            />
          </mesh>
        </group>
      ))}

      <group ref={botGroupRef} position={[BOT_START_POS.x, BOT_START_POS.y, BOT_START_POS.z]}>
        <WizardCharacter
          role="bot"
          hitFlash={dummyHitFlash}
          domainActive={domainActive}
          activeSpell={botActiveSpell}
          spellSeq={botCastSnapshot?.seq ?? 0}
          wandColor="#fb7185"
        />
        <mesh position={[0, 2.85, 0]}>
          <boxGeometry args={[2.1, 0.22, 0.08]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <mesh position={[-(1 - hpRatio) * 1.02, 2.85, 0.05]}>
          <boxGeometry args={[Math.max(0.02, 2.04 * hpRatio), 0.16, 0.09]} />
          <meshBasicMaterial color={hpRatio > 0.35 ? "#22c55e" : "#ef4444"} />
        </mesh>
      </group>

      <mesh ref={botProjRef} visible={false}>
        <sphereGeometry args={[0.45, 14, 14]} />
        <meshBasicMaterial color="#fb7185" blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {thirdPerson && (
        <group ref={playerGroupRef} position={[0, 0, 3]}>
          <WizardCharacter
            role="player"
            shieldActive={shieldActive}
            activeSpell={activeSpell}
            spellSeq={spellSeq}
            wandColor={projColor}
          />
        </group>
      )}

      {!thirdPerson && (
        <group ref={fpsWandRef} position={[0.38, 1.36, 2.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.036, 0.85, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, -0.46]}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshBasicMaterial color={projColor} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      )}

      <mesh ref={projectileRef} visible={projVisible}>
        <sphereGeometry
          args={[
            activeSpell === "PURPLE_HOLLOW" ? 0.9 : activeSpell === "FIREBALL" ? 0.7 : 0.3,
            16,
            16,
          ]}
        />
        <meshBasicMaterial
          color={projColor}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {projVisible && castSnapshot && (
        <SoftHaloSprite
          key={`halo-proj-${castSnapshot.seq}`}
          position={castSnapshot.origin}
          color={projColor}
          scale={activeSpell === "PURPLE_HOLLOW" ? 4.4 : 2.6}
          opacity={0.7}
        />
      )}

      {activeSpell === "SHIELD" && castSnapshot && (
        <mesh
          position={castOriginVec.clone().addScaledVector(castForward, 1.4)}
          rotation={[castSnapshot.pitch, castSnapshot.yaw, 0, "YXZ"]}
        >
          <boxGeometry args={[3.5, 2.6, 0.15]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {activeSpell === "DRAGONS_BREATH" && castSnapshot && (
        <mesh position={castOriginVec.clone().addScaledVector(castForward, 5.5)} quaternion={castQuat}>
          <coneGeometry args={[3.4, 11, 20, 1, true]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {activeSpell === "SAND_BURIAL" && (
        <group position={botHudPos}>
          {sandOffsets.map(([dx, dy, dz], i) => (
            <mesh key={i} position={[dx, dy, dz]}>
              <boxGeometry args={[0.8, 3.8, 0.8]} />
              <meshStandardMaterial color="#d97706" roughness={0.95} />
            </mesh>
          ))}
        </group>
      )}

      {activeSpell === "HOLY_SEAL" && (
        <group position={botHudPos}>
          <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.8, 0.1, 14, 36]} />
            <meshBasicMaterial color="#fde047" blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={[0, 5.5, 0]}>
            <cylinderGeometry args={[0.45, 0.9, 11, 16, 1, true]} />
            <meshBasicMaterial
              color="#fef08a"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {activeSpell === "DEAD_SUMMON" && (
        <group position={botHudPos}>
          {[-2.8, 2.8].map((x, i) => (
            <mesh key={i} position={[x, 2.4, 0]}>
              <boxGeometry args={[0.7, 4.8, 0.7]} />
              <meshStandardMaterial color={i === 0 ? "#312e81" : "#111827"} emissive="#1e1b4b" />
            </mesh>
          ))}
        </group>
      )}

      {activeSpell === "NUKE_VOID" && castSnapshot && <NukeVoidEffect target={castSnapshot.target} />}

      {activeSpell === "FROST_BLIZZARD" && castSnapshot && (
        <group position={castOriginVec.clone().addScaledVector(castForward, 5.5)}>
          <mesh rotation={[castSnapshot.pitch, castSnapshot.yaw, 0, "YXZ"]}>
            <boxGeometry args={[12, 4.6, 1.2]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.35} />
          </mesh>
          <mesh position={castForward.clone().multiplyScalar(2)} quaternion={castQuat}>
            <coneGeometry args={[5.5, 9, 16, 1, true]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {activeSpell === "HEAL" && castSnapshot && <HealAuraEffect origin={castSnapshot.origin} />}

      <UltimateSpellEffects activeSpell={activeSpell} cast={castSnapshot} botTarget={botHudPos} />

      {castSnapshot && activeSpell && SHOCKWAVE_SPELLS.has(activeSpell) && (
        <ShockwaveRing
          key={`wave-player-${castSnapshot.seq}`}
          target={castSnapshot.target}
          color={activeSpell === "NUKE_VOID" ? "#ef4444" : "#38bdf8"}
          maxScale={activeSpell === "NUKE_VOID" ? 9.5 : 7.5}
        />
      )}

      {castSnapshot && activeSpell && !NON_DAMAGE_SPELLS.has(activeSpell) && (
        <ImpactSparks
          key={`player-${castSnapshot.seq}`}
          origin={castSnapshot.target}
          color={
            activeSpell === "NUKE_VOID"
              ? "#ef4444"
              : activeSpell === "PURPLE_HOLLOW"
              ? "#c026d3"
              : activeSpell === "EXCALIBUR" || activeSpell === "PALM_OF_BUDDHA"
              ? "#fde047"
              : "#38bdf8"
          }
        />
      )}

      {botActiveSpell === "DRAGONS_BREATH" && botCastSnapshot && (
        <mesh
          position={botCastOriginVec.clone().addScaledVector(botCastForward, 5.5)}
          quaternion={botCastQuat}
        >
          <coneGeometry args={[3.4, 11, 20, 1, true]} />
          <meshBasicMaterial
            color="#f97316"
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {botActiveSpell === "SAND_BURIAL" && botCastSnapshot && (
        <group position={botCastSnapshot.target}>
          {sandOffsets.map(([dx, dy, dz], i) => (
            <mesh key={i} position={[dx, dy, dz]}>
              <boxGeometry args={[0.8, 3.8, 0.8]} />
              <meshStandardMaterial color="#d97706" roughness={0.95} />
            </mesh>
          ))}
        </group>
      )}

      {botActiveSpell === "HOLY_SEAL" && botCastSnapshot && (
        <group position={botCastSnapshot.target}>
          <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.8, 0.1, 14, 36]} />
            <meshBasicMaterial color="#fde047" blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={[0, 5.5, 0]}>
            <cylinderGeometry args={[0.45, 0.9, 11, 16, 1, true]} />
            <meshBasicMaterial
              color="#fef08a"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {botActiveSpell === "DEAD_SUMMON" && botCastSnapshot && (
        <group position={botCastSnapshot.target}>
          {[-2.8, 2.8].map((x, i) => (
            <mesh key={i} position={[x, 2.4, 0]}>
              <boxGeometry args={[0.7, 4.8, 0.7]} />
              <meshStandardMaterial color={i === 0 ? "#312e81" : "#111827"} emissive="#1e1b4b" />
            </mesh>
          ))}
        </group>
      )}

      {botActiveSpell === "FROST_BLIZZARD" && botCastSnapshot && (
        <group position={botCastSnapshot.target}>
          <mesh rotation={[botCastSnapshot.pitch, botCastSnapshot.yaw, 0, "YXZ"]}>
            <boxGeometry args={[12, 4.6, 1.2]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.35} />
          </mesh>
        </group>
      )}

      {botActiveSpell === "NUKE_VOID" && botCastSnapshot && (
        <NukeVoidEffect target={botCastSnapshot.target} />
      )}
      <UltimateSpellEffects activeSpell={botActiveSpell} cast={botCastSnapshot} botTarget={botHudPos} />

      {botCastSnapshot && botActiveSpell && SHOCKWAVE_SPELLS.has(botActiveSpell) && (
        <ShockwaveRing
          key={`wave-bot-${botCastSnapshot.seq}`}
          target={botCastSnapshot.target}
          color="#fb7185"
          maxScale={7.0}
        />
      )}

      {slashAngle !== null && castSnapshot && (
        <SlashEffect
          angle={slashAngle}
          origin={castSnapshot.origin}
          yaw={castSnapshot.yaw}
          pitch={castSnapshot.pitch}
        />
      )}
    </>
  );
}

export default function ArenaScene(props: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClick = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (canvas && document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className="cursor-crosshair"
      style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}
    >
      <Canvas
        dpr={[1, 2]}
        resize={{ scroll: false }}
        style={{ width: "100%", height: "100%", display: "block" }}
        camera={{ position: [0, props.thirdPerson ? 3 : 1.7, props.thirdPerson ? 7 : 3], fov: 70 }}
      >
        <ArenaContent {...props} />
      </Canvas>
    </div>
  );
}