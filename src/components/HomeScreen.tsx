import React, { useRef } from "react";
import { Leaf, Trash2, ChevronRight } from "lucide-react";
import type { HistoryItem, PlantStatus } from "../types/plant";
import { formatRelativeTime } from "../utils/plantLogic";

interface HomeScreenProps {
  complaint: string;
  onComplaintChange: (value: string) => void;
  onSelectPhoto: (file: File) => void;
  history: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

function getStatusDotStyle(status: PlantStatus): { dotClass: string; label: string } {
  switch (status) {
    case "sehat":
      return { dotClass: "bg-emerald-500", label: "Sehat" };
    case "perhatian":
      return { dotClass: "bg-amber-400", label: "Perlu perhatian" };
    case "darurat":
      return { dotClass: "bg-rose-500", label: "Butuh tindakan" };
  }
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  complaint,
  onComplaintChange,
  onSelectPhoto,
  history,
  onSelectHistory,
  onClearHistory,
}) => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectPhoto(file);
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-7">
      {/* Header Brand */}
      <header className="pt-2 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
          <Leaf className="h-9 w-9" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Dokter Tanaman
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Foto tanamanmu, tahu masalahnya dalam 10 detik
        </p>
      </header>

      {/* Primary Action Card */}
      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/5 space-y-4">
        {/* Hidden file inputs triggered by accessible buttons below */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          data-testid="camera-file-input"
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          data-testid="gallery-file-input"
          className="hidden"
        />

        {/* Primary Big Green Camera Button */}
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="flex min-h-[68px] w-full items-center justify-center gap-2.5 rounded-3xl bg-emerald-600 px-6 py-4 text-xl font-bold text-white shadow-lg shadow-emerald-600/25 transition-transform duration-150 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <span className="whitespace-nowrap">📷 Foto Tanaman</span>
        </button>

        {/* Secondary Gallery Button */}
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-3xl border-2 border-emerald-200 bg-emerald-50/60 px-6 py-3.5 text-lg font-semibold text-emerald-900 transition-colors duration-150 hover:bg-emerald-100/70 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
        >
          <span className="whitespace-nowrap">🖼️ Pilih dari Galeri</span>
        </button>

        {/* Optional Single-Line Complaint Input */}
        <div className="pt-1">
          <label htmlFor="complaint-input" className="sr-only">
            Ceritakan keluhannya (opsional)
          </label>
          <input
            id="complaint-input"
            type="text"
            value={complaint}
            onChange={(e) => onComplaintChange(e.target.value)}
            maxLength={200}
            placeholder="Ceritakan keluhannya (opsional), mis. daun menguning sejak seminggu"
            className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
          />
        </div>
      </section>

      {/* Recent Checks History */}
      <section aria-labelledby="history-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 id="history-heading" className="whitespace-nowrap text-lg font-bold text-slate-900 sm:text-xl">
            Pemeriksaan Terakhir
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-2 text-base font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hapus riwayat</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-3xl bg-white/80 p-6 text-center shadow-sm ring-1 ring-slate-200/70">
            <p className="text-base text-slate-500">
              Belum ada pemeriksaan sebelumnya. Yuk foto tanamanmu untuk mulai memeriksa!
            </p>
          </div>
        ) : (
          <ul className="space-y-3" data-testid="history-list">
            {history.map((item) => {
              const statusInfo = getStatusDotStyle(item.diagnosis.status);
              const relativeTime = formatRelativeTime(item.createdAt);

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectHistory(item)}
                    aria-label={`Lihat hasil ${item.diagnosis.plantName}, status ${statusInfo.label}, ${relativeTime}`}
                    className="flex w-full items-center gap-4 rounded-3xl bg-white p-3.5 text-left shadow-sm ring-1 ring-slate-200/70 transition-all duration-150 hover:ring-emerald-300 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.diagnosis.plantName}
                      referrerPolicy="no-referrer"
                      className="h-20 w-20 shrink-0 rounded-2xl bg-emerald-50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold text-slate-900">
                        {item.diagnosis.plantName || "Tanaman"}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-base text-slate-600">
                        <span
                          className={`inline-block h-3 w-3 shrink-0 rounded-full ${statusInfo.dotClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium">{statusInfo.label}</span>
                      </div>
                      <p className="mt-0.5 text-base text-slate-500">{relativeTime}</p>
                    </div>
                    <ChevronRight
                      className="h-6 w-6 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
