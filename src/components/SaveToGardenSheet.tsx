import React, { useState } from "react";
import { X } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage, GardenLocation } from "../types/plant";
import { VALID_LOCATIONS } from "../utils/gardenLogic";

interface SaveToGardenSheetProps {
  lang: AppLanguage;
  defaultNickname: string;
  isSaving: boolean;
  onSave: (nickname: string, location: GardenLocation) => void;
  onClose: () => void;
}

export const SaveToGardenSheet: React.FC<SaveToGardenSheetProps> = ({
  lang,
  defaultNickname,
  isSaving,
  onSave,
  onClose,
}) => {
  const dict = getTranslations(lang);
  const [nickname, setNickname] = useState(defaultNickname || "Tanaman Baru");
  const [location, setLocation] = useState<GardenLocation>("Teras");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    onSave(nickname.trim() || defaultNickname || "Tanaman", location);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-garden-title"
      data-testid="save-garden-sheet"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-5 md:rounded-3xl dark:bg-[#18201c] dark:ring-1 dark:ring-white/10">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 md:hidden dark:bg-slate-600" aria-hidden="true" />

        <div className="flex items-center justify-between gap-2">
          <h2 id="save-garden-title" className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
            {dict.garden.saveSheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label={dict.detail.cancelBtn}
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="garden-nickname-input"
              className="mb-1.5 block text-base font-semibold text-slate-800 dark:text-slate-200"
            >
              {dict.garden.nicknameLabel}
            </label>
            <input
              id="garden-nickname-input"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={60}
              required
              placeholder={dict.garden.nicknamePlaceholder}
              className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100 dark:border-white/15 dark:bg-white/5 dark:text-[#e8efe9] dark:focus:bg-white/10"
            />
          </div>

          <div className="space-y-2">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              {dict.garden.locationLabel}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {VALID_LOCATIONS.map((loc) => {
                const active = location === loc;
                const displayLabel = dict.garden.locations[loc] || loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(loc)}
                    aria-label={displayLabel}
                    aria-pressed={active}
                    className={`min-h-[48px] rounded-2xl border px-3.5 py-2.5 text-base font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-emerald-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    {displayLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            aria-label={dict.garden.saveBtn}
            className="flex min-h-[56px] w-full items-center justify-center rounded-3xl bg-emerald-600 px-6 py-3.5 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-colors duration-200 hover:bg-emerald-700 disabled:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            {isSaving ? dict.garden.savingBtn : dict.garden.saveBtn}
          </button>
        </form>
      </div>
    </div>
  );
};
