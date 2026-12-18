"use client";
import { useEffect, useRef, useState } from "react";
import {
  BANK_POSE_SPELLS,
  classifyExtendedPose,
  classifyHandPose,
  DEFAULT_WRIST_THRESHOLDS,
  GestureDebouncer,
  POSE_TO_SPELL,
  resolveCompositeSpell,
  WristMotionBuffer,
  type CastBank,
  type ExtendedPose,
  type Landmark,
  type MotionTag,
  type RawPose,
  type SpellEvent,
} from "@/lib/gestureEngine";
import { predictPoseWithMlp, type ExportedMlpModel } from "@/lib/gestureMl";
import { LandmarkCsvRecorder } from "@/lib/gestureRecorder";

export type AimDelta = { dx: number; dy: number };

type Props = {
  onSpell: (event: SpellEvent) => void;
  onAimDelta?: (delta: AimDelta) => void;
  webcamAimEnabled?: boolean;
  castBank?: CastBank;
  minConfidence?: number;
  useCompositeMotion?: boolean;
};

const RECORD_LABELS = [
  "NONE",
  "OPEN_PALM",
  "INDEX_UP",
  "PEACE",
  "CROSSED",
  "SHAKA",
  "ROCK_ON",
  "THREE_FINGERS",
  "FIST",
] as const;

const AIM_CLUTCH_POSES = new Set<string>(["OPEN_PALM", "INDEX_UP", "PEACE"]);

function isValidMlpModel(data: unknown): data is ExportedMlpModel {
  if (!data || typeof data !== "object") return false;
  const candidate = data as Partial<ExportedMlpModel>;
  return (
    Array.isArray(candidate.classes) &&
    candidate.classes.length > 0 &&
    Array.isArray(candidate.layers) &&
    candidate.layers.length > 0 &&
    Boolean(candidate.scaler) &&
    Array.isArray(candidate.scaler?.mean) &&
    Array.isArray(candidate.scaler?.scale)
  );
}

function resolveSpellForPose(pose: ExtendedPose | RawPose, bank: CastBank): SpellEvent | null {
  if (pose === "NONE") return null;
  const bankSpell = BANK_POSE_SPELLS[bank]?.[pose as Exclude<ExtendedPose, "NONE">];
  if (bankSpell) return bankSpell;
  return POSE_TO_SPELL[pose as Exclude<RawPose, "NONE">] ?? null;
}

export default function HandTracker({
  onSpell,
  onAimDelta,
  webcamAimEnabled = false,
  castBank = "CORE",
  minConfidence = 0.78,
  useCompositeMotion = true,
}: Props) {
  const [cameraError, setCameraError] = useState(false);
  const [detectedPose, setDetectedPose] = useState<string>("NONE");
  const [modelMode, setModelMode] = useState<"ML" | "RULES">("RULES");
  const [confidencePct, setConfidencePct] = useState<number | null>(null);

  const [recordLabel, setRecordLabel] = useState<string>("PEACE");
  const [isRecording, setIsRecording] = useState(false);
  const [sampleCount, setSampleCount] = useState(0);
  const [telemetry, setTelemetry] = useState({
    pose: "NONE",
    motion: "HOLD",
    dx: 0,
    dy: 0,
    dz: 0,
    totalPath: 0,
    spinRad: 0,
  });

  const mlpModelRef = useRef<ExportedMlpModel | null>(null);
  const debouncerRef = useRef(new GestureDebouncer<ExtendedPose | RawPose>());
  const signDebouncerRef = useRef(new GestureDebouncer<string>());
  const motionBufferRef = useRef(new WristMotionBuffer(360, 14));
  const recorderRef = useRef(new LandmarkCsvRecorder());
  const prevAnchorRef = useRef<{ x: number; y: number } | null>(null);
  const lastRecordAtRef = useRef(0);
  const lastSeenHandAtRef = useRef(0);
  const lastTelemetryAtRef = useRef(0);

  const onSpellRef = useRef(onSpell);
  const onAimDeltaRef = useRef(onAimDelta);
  const webcamAimEnabledRef = useRef(webcamAimEnabled);
  const castBankRef = useRef(castBank);
  const minConfidenceRef = useRef(minConfidence);
  const useCompositeMotionRef = useRef(useCompositeMotion);
  const isRecordingRef = useRef(isRecording);
  const recordLabelRef = useRef(recordLabel);
  const processLandmarksRef = useRef<(landmarks: Landmark[] | undefined) => void>(() => {});
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    onSpellRef.current = onSpell;
  }, [onSpell]);

  useEffect(() => {
    onAimDeltaRef.current = onAimDelta;
  }, [onAimDelta]);

  useEffect(() => {
    webcamAimEnabledRef.current = webcamAimEnabled;
    if (!webcamAimEnabled) prevAnchorRef.current = null;
  }, [webcamAimEnabled]);

  useEffect(() => {
    if (castBankRef.current !== castBank) {
      castBankRef.current = castBank;
      debouncerRef.current.reset();
      signDebouncerRef.current.reset();
      motionBufferRef.current.clear();
    }
  }, [castBank]);

  useEffect(() => {
    minConfidenceRef.current = minConfidence;
  }, [minConfidence]);

  useEffect(() => {
    useCompositeMotionRef.current = useCompositeMotion;
  }, [useCompositeMotion]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    recordLabelRef.current = recordLabel;
  }, [recordLabel]);

  // Load exported scikit-learn MLP weights; fall back cleanly to rule-based poses
  useEffect(() => {
    const controller = new AbortController();

    async function loadModel() {
      try {
        const res = await fetch("/models/gesture_mlp.json", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          mlpModelRef.current = null;
          setModelMode("RULES");
          return;
        }
        const json: unknown = await res.json();
        if (!isValidMlpModel(json)) {
          mlpModelRef.current = null;
          setModelMode("RULES");
          return;
        }
        mlpModelRef.current = json;
        setModelMode("ML");
      } catch {
        if (controller.signal.aborted) return;
        mlpModelRef.current = null;
        setModelMode("RULES");
      }
    }

    loadModel();
    return () => controller.abort();
  }, []);

  // Call this from your MediaPipe Hands / frame loop when landmarks arrive
  const processLandmarks = (landmarks: Landmark[] | undefined) => {
    const now = performance.now();
    const hasHand = Boolean(landmarks && landmarks.length >= 21);

    if (!hasHand || !landmarks) {
      prevAnchorRef.current = null;
      if (now - lastSeenHandAtRef.current > 180) {
        motionBufferRef.current.clear();
        signDebouncerRef.current.reset();
        debouncerRef.current.reset();
      }
      setConfidencePct(null);
      setDetectedPose("NONE");
      return;
    }
    lastSeenHandAtRef.current = now;

    if (process.env.NODE_ENV !== "production" && isRecordingRef.current) {
      if (now - lastRecordAtRef.current >= 120) {
        lastRecordAtRef.current = now;
        const total = recorderRef.current.record(landmarks, recordLabelRef.current);
        setSampleCount(total);
      }
    }

    let rawPose: ExtendedPose | RawPose = "NONE";
    const model = mlpModelRef.current;

    if (model) {
      const pred = predictPoseWithMlp(model, landmarks, minConfidenceRef.current);
      rawPose = pred.pose;
      setConfidencePct(Math.round(pred.confidence * 100));
    } else {
      setConfidencePct(null);
      const extended = classifyExtendedPose(landmarks);
      rawPose = extended !== "NONE" ? extended : classifyHandPose(landmarks);
    }

    const anchor = landmarks[5] ?? landmarks[0];
    const prev = prevAnchorRef.current;
    prevAnchorRef.current = { x: anchor.x, y: anchor.y };
    const isAimingPose = AIM_CLUTCH_POSES.has(rawPose);

    if (prev && webcamAimEnabledRef.current && isAimingPose) {
      const dx = anchor.x - prev.x;
      const dy = anchor.y - prev.y;
      onAimDeltaRef.current?.({ dx, dy });
    }

    motionBufferRef.current.push(landmarks, now);

    if (useCompositeMotionRef.current) {
      const motion = motionBufferRef.current.detectMotion(
        rawPose as ExtendedPose,
        DEFAULT_WRIST_THRESHOLDS
      );
      if (process.env.NODE_ENV !== "production" && now - lastTelemetryAtRef.current >= 100) {
        lastTelemetryAtRef.current = now;
        const stats = motionBufferRef.current.getTelemetry();
        setTelemetry({
          pose: rawPose,
          motion,
          dx: stats.dx,
          dy: stats.dy,
          dz: stats.dz,
          totalPath: stats.totalPath,
          spinRad: stats.spinRad,
        });
      }
      const compositeKey = rawPose === "NONE" ? "NONE" : `${rawPose}:${motion}`;
      setDetectedPose(compositeKey);

      const holdMs = motion === "THRUST" ? 120 : 260;
      const globalCdMs = motion === "THRUST" ? 300 : 420;
      const firedKey = signDebouncerRef.current.update(compositeKey, now, holdMs, globalCdMs);
      if (firedKey !== "NONE") {
        const [posePart, motionPart] = firedKey.split(":") as [ExtendedPose, MotionTag];
        const spell = resolveCompositeSpell(posePart, motionPart);
        if (spell) {
          if (spell.type === "DIMENSIONAL_SLASH") {
            const delta = motionBufferRef.current.getDelta();
            const hasVector = Math.hypot(delta.dx, delta.dy) > 0.15;
            onSpellRef.current({
              type: "DIMENSIONAL_SLASH",
              dx: hasVector ? delta.dx : 0.35,
              dy: hasVector ? delta.dy : 0.2,
            });
          } else {
            onSpellRef.current(spell);
          }
        }
      }
      return;
    }

    setDetectedPose(rawPose);
    const holdMs = castBankRef.current === "ULTIMATE" ? 450 : 300;
    const fired = debouncerRef.current.update(rawPose, now, holdMs, 350);
    if (fired !== "NONE") {
      const spell = resolveSpellForPose(fired, castBankRef.current);
      if (spell) onSpellRef.current(spell);
    }
  };

  useEffect(() => {
    processLandmarksRef.current = processLandmarks;
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    let rafId: number | null = null;
    let landmarker:
      | {
          detectForVideo: (v: HTMLVideoElement, t: number) => { landmarks?: Landmark[][] };
          close: () => void;
        }
      | null = null;

    const debouncer = debouncerRef.current;
    const signDebouncer = signDebouncerRef.current;
    const motionBuffer = motionBufferRef.current;

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setCameraError(true);
          return;
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 180, facingMode: "user" },
          audio: false,
        });
        if (cancelled) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
        if (cancelled) return;

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        if (cancelled) return;

        const created = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });
        if (cancelled) {
          created.close();
          return;
        }
        landmarker = created;

        let lastVideoTime = -1;
        const tick = () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const res = landmarker.detectForVideo(video, performance.now());
            processLandmarksRef.current(res.landmarks?.[0]);
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        if (!cancelled) setCameraError(true);
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      landmarker?.close();
      stream?.getTracks().forEach((t) => t.stop());
      prevAnchorRef.current = null;
      debouncer.reset();
      signDebouncer.reset();
      motionBuffer.clear();
    };
  }, []);

  if (cameraError) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontSize: 11,
          color: "#cbd5e1",
        }}
      >
        No camera detected — use keys 1–6
      </div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <video
        ref={videoRef}
        playsInline
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }}
      />
      {process.env.NODE_ENV !== "production" && (
        <div
          style={{
            position: "absolute",
            left: 6,
            top: 6,
            padding: "2px 6px",
            borderRadius: 6,
            fontSize: 9,
            lineHeight: 1.3,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            color: "#fde047",
            background: "rgba(2, 6, 23, 0.82)",
            pointerEvents: "none",
          }}
        >
          <div>{telemetry.pose}:{telemetry.motion}</div>
          <div>dx:{telemetry.dx} dy:{telemetry.dy} dz:{telemetry.dz}</div>
          <div>path:{telemetry.totalPath} spin:{telemetry.spinRad}</div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 6,
          bottom: 6,
          padding: "2px 6px",
          borderRadius: 6,
          fontSize: 10,
          fontWeight: 700,
          color: "#67e8f9",
          background: "rgba(2, 6, 23, 0.78)",
        }}
      >
        {modelMode} · {detectedPose}
        {modelMode === "ML" && confidencePct !== null ? ` (${confidencePct}%)` : ""}
      </div>

      {process.env.NODE_ENV !== "production" && (
        <div
          style={{
            position: "absolute",
            right: 6,
            bottom: 6,
            display: "flex",
            gap: 4,
            alignItems: "center",
            background: "rgba(2, 6, 23, 0.85)",
            padding: "2px 4px",
            borderRadius: 6,
            fontSize: 9,
          }}
        >
          <select
            value={recordLabel}
            onChange={(e) => setRecordLabel(e.target.value)}
            style={{ background: "#0f172a", color: "#fff", borderRadius: 4, padding: "1px 3px" }}
          >
            {RECORD_LABELS.map((lbl) => (
              <option key={lbl} value={lbl}>
                {lbl}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setIsRecording((v) => !v)}
            style={{
              background: isRecording ? "#dc2626" : "#0284c7",
              color: "#fff",
              borderRadius: 4,
              padding: "1px 5px",
              border: "none",
              cursor: "pointer",
            }}
          >
            {isRecording ? `Stop (${sampleCount})` : "Rec"}
          </button>
          <button
            type="button"
            onClick={() => recorderRef.current.download()}
            disabled={sampleCount === 0}
            style={{
              background: "#1e293b",
              color: "#fff",
              borderRadius: 4,
              padding: "1px 5px",
              border: "none",
              cursor: sampleCount === 0 ? "not-allowed" : "pointer",
            }}
          >
            CSV
          </button>
        </div>
      )}
    </div>
  );
}