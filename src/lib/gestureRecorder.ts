export type RecorderLandmark = {
  x?: number;
  y?: number;
  z?: number;
};

const NUM_LANDMARKS = 21;

function safeCoord(value: number | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "0.000000";
  return value.toFixed(6);
}

export class LandmarkCsvRecorder {
  private rows: string[] = [];
  private labelCounts: Record<string, number> = {};

  record(landmarks: ReadonlyArray<RecorderLandmark> | undefined, label: string): number {
    if (!landmarks || landmarks.length < NUM_LANDMARKS) return this.rows.length;

    const coords: string[] = [];
    for (let i = 0; i < NUM_LANDMARKS; i++) {
      const pt = landmarks[i];
      coords.push(safeCoord(pt?.x), safeCoord(pt?.y), safeCoord(pt?.z));
    }

    const safeLabel =
      label.replace(/,/g, "_").replace(/[\r\n]+/g, " ").trim() || "NONE";
    this.rows.push(`${coords.join(",")},${safeLabel}`);
    this.labelCounts[safeLabel] = (this.labelCounts[safeLabel] ?? 0) + 1;
    return this.rows.length;
  }

  count(): number {
    return this.rows.length;
  }

  countsByLabel(): Record<string, number> {
    return { ...this.labelCounts };
  }

  clear(): void {
    this.rows = [];
    this.labelCounts = {};
  }

  download(filename = "hand_landmarks.csv"): void {
    if (this.rows.length === 0 || typeof document === "undefined") return;

    const header = [
      ...Array.from({ length: NUM_LANDMARKS * 3 }, (_, i) => `f${i}`),
      "label",
    ].join(",");

    const csv = [header, ...this.rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}