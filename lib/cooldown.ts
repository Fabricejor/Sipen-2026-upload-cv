export const COOLDOWN_HOURS = 6;
export const COOLDOWN_DURATION_MS = COOLDOWN_HOURS * 60 * 60 * 1000;
export const COOLDOWN_STORAGE_KEY = "sipen_2026_cv_cooldown_v1";

export interface CooldownState {
  active: boolean;
  uploadedAt: number | null;
  expiresAt: number | null;
  remainingMs: number;
  fileName: string | null;
}

export const INACTIVE_COOLDOWN: CooldownState = {
  active: false,
  uploadedAt: null,
  expiresAt: null,
  remainingMs: 0,
  fileName: null,
};

export interface CountdownParts {
  hours: string;
  minutes: string;
  seconds: string;
  progressPercent: number;
}

export function getCountdownParts(
  remainingMs: number,
  totalDurationMs: number = COOLDOWN_DURATION_MS
): CountdownParts {
  const safeMs = Math.max(0, remainingMs);
  const totalSeconds = Math.ceil(safeMs / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  const elapsedRatio =
    totalDurationMs > 0
      ? Math.min(1, Math.max(0, 1 - safeMs / totalDurationMs))
      : 1;

  return {
    hours: String(h).padStart(2, "0"),
    minutes: String(m).padStart(2, "0"),
    seconds: String(s).padStart(2, "0"),
    progressPercent: Math.round(elapsedRatio * 100),
  };
}

export function formatRemainingFrench(remainingMs: number): string {
  const safeMs = Math.max(0, remainingMs);
  const totalMinutes = Math.ceil(safeMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours} h ${String(minutes).padStart(2, "0")} min`;
  }
  if (hours > 0) {
    return `${hours} h`;
  }
  if (minutes > 1) {
    return `${minutes} minutes`;
  }
  return "moins d'une minute";
}
