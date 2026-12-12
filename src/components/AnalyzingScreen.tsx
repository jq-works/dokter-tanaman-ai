import React, { useEffect, useState } from "react";

interface AnalyzingScreenProps {
  imageUrl: string;
}

const SCAN_MESSAGES = [
  "Mengenali tanaman...",
  "Memeriksa daun dan batang...",
  "Menyiapkan saran...",
];

export const AnalyzingScreen: React.FC<AnalyzingScreenProps> = ({ imageUrl }) => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % SCAN_MESSAGES.length);
    }, 1500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-6 space-y-6" data-testid="analyzing-screen">
      {/* Photo container with animated vertical green scan line */}
      <div className="relative w-full overflow-hidden rounded-3xl bg-slate-900 shadow-lg ring-1 ring-emerald-900/15 aspect-[4/5] max-h-[420px]">
        <img
          src={imageUrl}
          alt="Foto tanaman yang sedang diperiksa"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />

        {/* Subtle dark scrim for laser visibility */}
        <div className="pointer-events-none absolute inset-0 bg-emerald-950/15" />

        {/* Animated green scan sweep */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-scan-sweep h-full w-full">
            <div className="h-1.5 w-full bg-emerald-400 shadow-[0_0_24px_6px_rgba(52,211,153,0.85)]" />
            <div className="h-16 w-full bg-gradient-to-b from-emerald-400/30 to-transparent" />
          </div>
        </div>
      </div>

      {/* Cycling analysis status text */}
      <div className="w-full rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-emerald-950/5">
        <p
          aria-live="polite"
          className="text-xl font-bold text-emerald-800 transition-opacity duration-200"
        >
          {SCAN_MESSAGES[messageIndex]}
        </p>
        <p className="mt-2 text-base text-slate-600">
          Sebentar ya, dokter sedang melihat kondisi tanamanmu.
        </p>
      </div>
    </div>
  );
};
