import React from "react";

export function DarkPanelCurves() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Top-right sweeping SIPEN green arc hugging the split edge */}
      <div
        className="absolute -top-16 -right-24 h-72 w-56 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, #0A922D 0%, #087A25 48%, transparent 78%)",
        }}
      />
      <svg
        viewBox="0 0 180 340"
        fill="none"
        className="absolute top-0 right-0 h-72 w-24 opacity-85"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="darkTopArc" x1="1" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#0A922D" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#0A922D" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0A922D" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M180 0H125C155 95 162 195 120 340H180V0Z"
          fill="url(#darkTopArc)"
        />
      </svg>

      {/* Bottom-left sculpted organic SIPEN green wave */}
      <div
        className="absolute -bottom-16 -left-16 h-60 w-64 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 40% 60%, #0A922D 0%, #087A25 55%, transparent 78%)",
        }}
      />
      <svg
        viewBox="0 0 280 180"
        fill="none"
        className="absolute bottom-0 left-0 h-32 w-52 lg:h-36 lg:w-60"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="darkBottomWave" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#14B33E" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#0A922D" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#054C17" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M0 15C98 18 195 75 240 180H0V15Z"
          fill="url(#darkBottomWave)"
        />
      </svg>
    </div>
  );
}

export function LightPanelCurves() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle top-left soft SIPEN green whisper on desktop near split border */}
      <div
        className="hidden md:block absolute -top-20 -left-20 h-56 w-56 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, #0A922D 0%, transparent 72%)",
        }}
      />

      {/* Bottom-left organic SIPEN green curve */}
      <div
        className="absolute -bottom-14 -left-12 h-40 w-44 md:h-48 md:w-52 rounded-full opacity-25 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, #0A922D 0%, #E8F7EC 58%, transparent 78%)",
        }}
      />
      <svg
        viewBox="0 0 220 130"
        fill="none"
        className="absolute bottom-0 left-0 h-16 w-28 sm:h-20 sm:w-36 md:h-24 md:w-44"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="lightBottomLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0A922D" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E8F7EC" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <path
          d="M0 14C62 24 132 62 178 130H0V14Z"
          fill="url(#lightBottomLeft)"
        />
      </svg>

      {/* Bottom-right organic SIPEN green curve */}
      <div
        className="absolute -bottom-14 -right-12 h-40 w-44 md:h-48 md:w-52 rounded-full opacity-20 blur-2xl"
        style={{
          background:
            "radial-gradient(circle, #0A922D 0%, #E8F7EC 58%, transparent 78%)",
        }}
      />
      <svg
        viewBox="0 0 220 130"
        fill="none"
        className="absolute bottom-0 right-0 h-16 w-28 sm:h-20 sm:w-36 md:h-28 md:w-44"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="lightBottomRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0A922D" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#E8F7EC" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M220 8C152 28 84 74 42 130H220V8Z"
          fill="url(#lightBottomRight)"
        />
      </svg>
    </div>
  );
}
