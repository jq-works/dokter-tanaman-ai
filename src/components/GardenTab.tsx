import React from "react";
import { Flower2, Trash2 } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type {
  AppLanguage,
  GardenPlant,
  PlantDifficulty,
  PlantStatus,
  WishlistPlant,
} from "../types/plant";
import {
  computeGardenSummary,
  getLatestCheck,
  getPlantNextSummaryText,
} from "../utils/gardenLogic";

interface GardenTabProps {
  lang: AppLanguage;
  plants: GardenPlant[];
  wishlist: WishlistPlant[];
  selectedPlantId?: string;
  compactList?: boolean;
  onOpenPlant: (plantId: string) => void;
  onStartScan: () => void;
  onRemoveWishlist: (id: string) => void;
}

function getDifficultyBadge(difficulty: PlantDifficulty): string {
  switch (difficulty) {
    case "Mudah":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200";
    case "Sedang":
      return "bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-200";
    case "Sulit":
      return "bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200";
  }
}

export const GardenTab: React.FC<GardenTabProps> = ({
  lang,
  plants,
  wishlist,
  selectedPlantId,
  compactList = false,
  onOpenPlant,
  onStartScan,
  onRemoveWishlist,
}) => {
  const dict = getTranslations(lang);
  const summary = computeGardenSummary(plants);

  const getStatusBadge = (status: PlantStatus) => {
    switch (status) {
      case "sehat":
        return { dotClass: "bg-emerald-500", label: dict.garden.statusShort.sehat };
      case "perhatian":
        return { dotClass: "bg-amber-400", label: dict.garden.statusShort.perhatian };
      case "darurat":
        return { dotClass: "bg-rose-500", label: dict.garden.statusShort.darurat };
    }
  };

  return (
    <div className="space-y-6" data-testid="garden-tab">
      {/* Header + Count */}
      <header className="px-1 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-[#e8efe9]">
            {dict.garden.title}
          </h1>
          <span className="text-base font-semibold text-emerald-800 tabular-nums dark:text-emerald-300">
            {dict.garden.countLabel(summary.total)}
          </span>
        </div>

        {summary.total > 0 && (
          <p
            className="mt-2 text-base font-medium text-slate-700 tabular-nums dark:text-slate-300"
            data-testid="garden-summary"
          >
            {dict.garden.summaryLine(summary.sehat, summary.perhatian, summary.darurat)}
          </p>
        )}
      </header>

      {/* Empty State or Plant Grid */}
      {plants.length === 0 ? (
        <div
          className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-emerald-950/5 space-y-5 dark:bg-[#18201c] dark:ring-white/10"
          data-testid="garden-empty"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Flower2 className="h-10 w-10" aria-hidden="true" />
          </div>
          <p className="text-lg font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
            {dict.garden.emptyMsg}
          </p>
          <button
            type="button"
            onClick={onStartScan}
            aria-label={dict.garden.emptyCta}
            className="inline-flex min-h-[56px] w-full max-w-sm items-center justify-center rounded-3xl bg-emerald-600 px-6 py-3.5 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            {dict.garden.emptyCta}
          </button>
        </div>
      ) : compactList ? (
        <div className="space-y-2.5" data-testid="garden-split-list">
          {plants.map((plant) => {
            const latest = getLatestCheck(plant);
            const status = latest?.status ?? "sehat";
            const statusInfo = getStatusBadge(status);
            const nextText = getPlantNextSummaryText(plant, Date.now(), lang);
            const isSelected = selectedPlantId === plant.id;

            return (
              <button
                key={plant.id}
                type="button"
                onClick={() => onOpenPlant(plant.id)}
                aria-label={`${plant.nickname}, ${statusInfo.label}, ${nextText}`}
                aria-current={isSelected ? "true" : undefined}
                className={`flex w-full items-center gap-3 rounded-3xl p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
                  isSelected
                    ? "bg-emerald-50 ring-2 ring-emerald-500 shadow-sm dark:bg-emerald-950/60 dark:ring-emerald-500"
                    : "bg-white ring-1 ring-slate-200/80 hover:ring-emerald-300 dark:bg-[#18201c] dark:ring-white/10 dark:hover:ring-emerald-700"
                }`}
              >
                <img
                  src={plant.thumbnail}
                  alt={plant.nickname}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-2xl bg-emerald-50 object-cover dark:bg-white/10"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-base font-bold text-slate-900 dark:text-[#e8efe9]">
                    {plant.nickname}
                  </p>
                  <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${statusInfo.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{statusInfo.label}</span>
                  </div>
                  <p className="truncate text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {nextText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4"
          data-testid="garden-grid"
        >
          {plants.map((plant) => {
            const latest = getLatestCheck(plant);
            const status = latest?.status ?? "sehat";
            const statusInfo = getStatusBadge(status);
            const nextText = getPlantNextSummaryText(plant, Date.now(), lang);

            return (
              <button
                key={plant.id}
                type="button"
                onClick={() => onOpenPlant(plant.id)}
                aria-label={`${plant.nickname}, ${statusInfo.label}, ${nextText}`}
                className="flex flex-col overflow-hidden rounded-3xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-200/80 transition-all hover:ring-emerald-300 hover:shadow-md active:scale-[0.98] dark:bg-[#18201c] dark:ring-white/10 dark:hover:ring-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
              >
                <img
                  src={plant.thumbnail}
                  alt={plant.nickname}
                  referrerPolicy="no-referrer"
                  className="aspect-square w-full rounded-2xl bg-emerald-50 object-cover dark:bg-white/10"
                />
                <div className="mt-2.5 space-y-1 min-w-0 w-full">
                  <p className="truncate text-base font-bold text-slate-900 dark:text-[#e8efe9]">
                    {plant.nickname}
                  </p>
                  <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${statusInfo.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{statusInfo.label}</span>
                  </div>
                  <p className="truncate text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {nextText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Ingin Ditanam (from Pelajari recommendations) */}
      {wishlist.length > 0 && (
        <section
          aria-labelledby="wishlist-heading"
          className="space-y-3 pt-1"
          data-testid="wishlist-section"
        >
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 id="wishlist-heading" className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]">
              {dict.garden.wishlistTitle}
            </h2>
            <span className="text-sm font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              {dict.garden.wishlistCount(wishlist.length)}
            </span>
          </div>

          <ul
            className={`grid grid-cols-1 gap-3 ${
              compactList ? "" : "md:grid-cols-2"
            }`}
          >
            {wishlist.map((item) => (
              <li
                key={item.id}
                className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-emerald-200/80 space-y-2 dark:bg-[#18201c] dark:ring-emerald-800/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-slate-900 dark:text-[#e8efe9]">
                      {item.name}
                    </p>
                    {item.latinName && (
                      <p className="font-latin text-sm italic text-slate-500 dark:text-slate-400">
                        {item.latinName}
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold ${getDifficultyBadge(
                      item.difficulty
                    )}`}
                  >
                    {dict.garden.difficultyLabels[item.difficulty]}
                  </span>
                </div>

                {item.reason && (
                  <p className="text-base text-slate-700 dark:text-slate-300">{item.reason}</p>
                )}
                {item.careSummary && (
                  <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                    💧 {item.careSummary}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onRemoveWishlist(item.id)}
                    aria-label={`${dict.garden.removeWishlistBtn} ${item.name}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-3 py-1.5 text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.garden.removeWishlistBtn}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
