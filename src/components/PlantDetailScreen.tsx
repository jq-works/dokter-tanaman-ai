import React, { useState } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  Droplets,
  MapPin,
  NotebookPen,
  Pencil,
  Printer,
  Send,
  Sprout,
  Sun,
  Trash2,
} from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type {
  AppLanguage,
  GardenCheckRecord,
  GardenNote,
  GardenPlant,
  PlantStatus,
} from "../types/plant";
import {
  addDaysToTimestamp,
  compareCheckProgress,
  formatNextScheduleDate,
  formatShortIndonesianDate,
  type ProgressBadgeKind,
} from "../utils/gardenLogic";

interface PlantDetailScreenProps {
  lang: AppLanguage;
  plant: GardenPlant;
  isSplitView?: boolean;
  onBack: () => void;
  onRename: (plantId: string, newNickname: string) => void;
  onMarkWatered: (plantId: string) => void;
  onMarkFertilized: (plantId: string) => void;
  onAddNote: (plantId: string, text: string) => void;
  onRecheckPlant: (plantId: string) => void;
  onDeletePlant: (plantId: string) => void;
}

type TimelineItem =
  | {
      kind: "check";
      id: string;
      date: number;
      check: GardenCheckRecord;
      progress: { kind: ProgressBadgeKind; label: string };
    }
  | {
      kind: "note";
      id: string;
      date: number;
      note: GardenNote;
    };

export const PlantDetailScreen: React.FC<PlantDetailScreenProps> = ({
  lang,
  plant,
  isSplitView = false,
  onBack,
  onRename,
  onMarkWatered,
  onMarkFertilized,
  onAddNote,
  onRecheckPlant,
  onDeletePlant,
}) => {
  const dict = getTranslations(lang);
  const [isEditingName, setIsEditingName] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState(plant.nickname);
  const [noteDraft, setNoteDraft] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [actionToast, setActionToast] = useState("");

  const nextWaterDate = addDaysToTimestamp(
    plant.lastWateredAt,
    plant.carePlan.wateringEveryDays
  );
  const nextFertilizeDate = addDaysToTimestamp(
    plant.lastFertilizedAt,
    plant.carePlan.fertilizeEveryDays
  );

  const getStatusPill = (status: PlantStatus) => {
    switch (status) {
      case "sehat":
        return {
          cls: "bg-emerald-100 text-emerald-900",
          dotCls: "bg-emerald-500",
          label: dict.garden.statusShort.sehat,
        };
      case "perhatian":
        return {
          cls: "bg-amber-100 text-amber-950",
          dotCls: "bg-amber-500",
          label: dict.garden.statusShort.perhatian,
        };
      case "darurat":
        return {
          cls: "bg-rose-100 text-rose-900",
          dotCls: "bg-rose-500",
          label: dict.garden.statusShort.darurat,
        };
    }
  };

  // Merge checks (with progress comparison) and notes chronologically newest->oldest
  const chronologicalChecks = [...plant.checks].sort((a, b) => a.date - b.date);
  const checkItems: TimelineItem[] = chronologicalChecks.map((check, idx) => {
    const prev = idx > 0 ? chronologicalChecks[idx - 1] : undefined;
    return {
      kind: "check",
      id: `check-${check.id}`,
      date: check.date,
      check,
      progress: compareCheckProgress(check.status, prev?.status, lang),
    };
  });

  const noteItems: TimelineItem[] = (plant.notes ?? []).map((note) => ({
    kind: "note",
    id: `note-${note.id}`,
    date: note.date,
    note,
  }));

  const timelineItems: TimelineItem[] = [...checkItems, ...noteItems].sort(
    (a, b) => b.date - a.date
  );

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nicknameDraft.trim();
    if (trimmed) {
      onRename(plant.id, trimmed);
    }
    setIsEditingName(false);
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    onAddNote(plant.id, trimmed);
    setNoteDraft("");
    setActionToast(dict.detail.noteAddedToast);
    window.setTimeout(() => setActionToast(""), 2500);
  };

  const triggerWatered = () => {
    onMarkWatered(plant.id);
    setActionToast(dict.detail.wateredToast);
    window.setTimeout(() => setActionToast(""), 2500);
  };

  const triggerFertilized = () => {
    onMarkFertilized(plant.id);
    setActionToast(dict.detail.fertilizedToast);
    window.setTimeout(() => setActionToast(""), 2500);
  };

  const displayLocation = dict.garden.locations[plant.location] || plant.location;

  return (
    <div className="space-y-5 pb-6" data-testid="plant-detail-screen">
      {/* Top back & location + Print */}
      <div className="flex items-center justify-between gap-2" data-print-hide="true">
        <button
          type="button"
          onClick={onBack}
          aria-label={dict.detail.backToGarden}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
            isSplitView ? "lg:hidden" : ""
          }`}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{dict.detail.backToGarden}</span>
        </button>

        <span className="inline-flex items-center gap-1.5 text-base font-medium text-slate-600">
          <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>{displayLocation}</span>
        </span>

        <button
          type="button"
          onClick={() => window.print()}
          aria-label={dict.detail.printBtn}
          className="hidden lg:inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>{dict.detail.printBtn}</span>
        </button>
      </div>

      {/* Big Photo & Header */}
      <section className="print-card overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-emerald-950/8">
        <img
          src={plant.thumbnail}
          alt={plant.nickname}
          referrerPolicy="no-referrer"
          className="h-60 w-full bg-emerald-50 object-cover"
        />
        <div className="p-5 space-y-2">
          {isEditingName ? (
            <form onSubmit={handleSaveNickname} className="flex gap-2">
              <label htmlFor="edit-nickname" className="sr-only">
                {dict.garden.nicknameLabel}
              </label>
              <input
                id="edit-nickname"
                type="text"
                value={nicknameDraft}
                onChange={(e) => setNicknameDraft(e.target.value)}
                maxLength={60}
                autoFocus
                className="min-h-[48px] flex-1 rounded-2xl border border-emerald-400 bg-white px-3.5 text-lg font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-100"
              />
              <button
                type="submit"
                aria-label={dict.garden.saveBtn}
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-emerald-600 px-4 text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Check className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {plant.nickname}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNicknameDraft(plant.nickname);
                  setIsEditingName(true);
                }}
                data-print-hide="true"
                aria-label={dict.garden.nicknameLabel}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <Pencil className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}

          <p className="text-base font-medium text-slate-700">
            {plant.plantName}
            {plant.latinName && (
              <span className="font-latin italic text-slate-500">
                {" "}
                · {plant.latinName}
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Schedule Card + Quick Care Buttons */}
      <section className="print-card rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          {dict.detail.scheduleTitle}
        </h2>

        <div className="space-y-2.5 text-base text-slate-800">
          <p className="flex items-start gap-2.5">
            <Droplets className="mt-1 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
            <span>
              {dict.detail.waterEvery(
                plant.carePlan.wateringEveryDays,
                formatNextScheduleDate(nextWaterDate, Date.now(), lang)
              )}
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <Sprout className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              {dict.detail.fertilizeEvery(
                plant.carePlan.fertilizeEveryDays,
                formatNextScheduleDate(nextFertilizeDate, Date.now(), lang)
              )}
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <Sun className="mt-1 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
            <span>{plant.carePlan.sunlight}</span>
          </p>
        </div>

        {plant.carePlan.tips.length > 0 && (
          <ul className="space-y-1.5 border-t border-slate-100 pt-3 text-base text-slate-600">
            {plant.carePlan.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}

        {actionToast && (
          <p
            role="status"
            className="rounded-2xl bg-emerald-50 px-4 py-2.5 text-center text-base font-semibold text-emerald-800"
          >
            {actionToast}
          </p>
        )}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" data-print-hide="true">
          <button
            type="button"
            onClick={triggerWatered}
            aria-label={dict.detail.markWateredBtn}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-base font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <Droplets className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{dict.detail.markWateredBtn}</span>
          </button>
          <button
            type="button"
            onClick={triggerFertilized}
            aria-label={dict.detail.markFertilizedBtn}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-900 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
          >
            <Sprout className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{dict.detail.markFertilizedBtn}</span>
          </button>
        </div>
      </section>

      {/* Big Recheck Button */}
      <button
        type="button"
        onClick={() => onRecheckPlant(plant.id)}
        aria-label={dict.detail.recheckBtn}
        data-print-hide="true"
        className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
      >
        <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{dict.detail.recheckBtn}</span>
      </button>

      {/* Catatan Pribadi */}
      <section
        className="print-card rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3"
        data-print-hide="true"
      >
        <h2 className="text-xl font-bold text-slate-900">
          {dict.detail.notesTitle}
        </h2>
        <form onSubmit={handleSubmitNote} className="flex gap-2">
          <label htmlFor="plant-note-input" className="sr-only">
            {dict.detail.notePlaceholder}
          </label>
          <input
            id="plant-note-input"
            type="text"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            maxLength={240}
            placeholder={dict.detail.notePlaceholder}
            data-testid="plant-note-input"
            className="min-h-[48px] min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
          />
          <button
            type="submit"
            disabled={!noteDraft.trim()}
            aria-label={dict.detail.addNoteBtn}
            data-testid="plant-note-submit"
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{dict.detail.addNoteBtn}</span>
          </button>
        </form>
      </section>

      {/* Merged Health & Notes Timeline */}
      <section className="print-card rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          {dict.detail.timelineTitle}
        </h2>

        <ol className="space-y-4" data-testid="health-timeline">
          {timelineItems.map((entry, idx) => {
            if (entry.kind === "note") {
              return (
                <li
                  key={entry.id}
                  data-testid="timeline-note-item"
                  className="flex gap-3.5 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <NotebookPen className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-500">
                        {formatShortIndonesianDate(entry.date, lang)}
                      </span>
                      <span className="rounded-xl bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        {dict.detail.timelineNoteLabel}
                      </span>
                    </div>
                    <p className="text-base leading-relaxed text-slate-800">
                      {entry.note.text}
                    </p>
                  </div>
                </li>
              );
            }

            const { check, progress } = entry;
            const pill = getStatusPill(check.status);
            const progressStyle =
              progress.kind === "improved"
                ? "bg-emerald-100 text-emerald-900"
                : progress.kind === "worsened"
                ? "bg-rose-100 text-rose-800"
                : "bg-slate-100 text-slate-700";

            return (
              <li
                key={entry.id}
                className="relative flex gap-3.5 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
              >
                <img
                  src={check.thumbnail}
                  alt={`Check ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-2xl object-cover bg-slate-100"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-500">
                      {formatShortIndonesianDate(check.date, lang)}
                    </span>
                    <span className={`rounded-xl px-2.5 py-0.5 text-xs font-bold ${progressStyle}`}>
                      {progress.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-0.5 text-sm font-bold ${pill.cls}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${pill.dotCls}`}
                        aria-hidden="true"
                      />
                      <span>{pill.label}</span>
                    </span>
                    {check.status !== "sehat" && check.problem && (
                      <span className="text-base font-semibold text-slate-800">
                        {check.problem}
                      </span>
                    )}
                  </div>
                  {check.explanation && (
                    <p className="text-sm leading-relaxed text-slate-600">
                      {check.explanation}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Delete from Kebunku */}
      <div className="pt-2 text-center" data-print-hide="true">
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          aria-label={dict.detail.deleteBtn}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-4 py-2 text-base font-semibold text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>{dict.detail.deleteBtn}</span>
        </button>
      </div>

      {/* Confirmation Sheet/Modal (no window.confirm) */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-plant-title"
          data-testid="delete-plant-sheet"
        >
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 md:rounded-3xl">
            <div
              className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 md:hidden"
              aria-hidden="true"
            />
            <h3 id="delete-plant-title" className="text-xl font-bold text-slate-900">
              {dict.detail.deleteConfirmTitle(plant.nickname)}
            </h3>
            <p className="text-base text-slate-600">
              {dict.detail.deleteConfirmDesc}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={dict.detail.cancelBtn}
                className="min-h-[52px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                {dict.detail.cancelBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  onDeletePlant(plant.id);
                }}
                aria-label={dict.detail.confirmDeleteBtn}
                className="min-h-[52px] rounded-2xl bg-rose-600 px-4 py-3 text-base font-bold text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300"
              >
                {dict.detail.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
