import React, { useEffect, useState } from "react";
import { ArrowLeft, Camera, RefreshCw } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import { fetchLearnProblemDetail, PlantApiError } from "../services/plantApi";
import type { AppLanguage, LearnProblemDetail } from "../types/plant";
import { loadLearnProblemCache, saveLearnProblemCache } from "../utils/appStorage";
import type { CommonProblemDef } from "../utils/learnCatalog";
import { ProblemGlyph } from "./AppIcons";

interface LearnDetailScreenProps {
  lang: AppLanguage;
  problem: CommonProblemDef;
  onBack: () => void;
  onStartScan: () => void;
}

export const LearnDetailScreen: React.FC<LearnDetailScreenProps> = ({
  lang,
  problem,
  onBack,
  onStartScan,
}) => {
  const dict = getTranslations(lang);
  const [detail, setDetail] = useState<LearnProblemDetail | null>(() =>
    loadLearnProblemCache(problem.id, lang)
  );
  const [loading, setLoading] = useState<boolean>(
    () => !loadLearnProblemCache(problem.id, lang)
  );
  const [errorMsg, setErrorMsg] = useState("");

  const loadContent = async (forceRefresh = false) => {
    if (!forceRefresh) {
      const cached = loadLearnProblemCache(problem.id, lang);
      if (cached) {
        setDetail(cached);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const result = await fetchLearnProblemDetail(problem.title, lang);
      saveLearnProblemCache(problem.id, result, lang);
      setDetail(result);
    } catch (err) {
      setErrorMsg(
        err instanceof PlantApiError && err.message ? err.message : dict.error.server
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cached = loadLearnProblemCache(problem.id, lang);
    if (cached) {
      setDetail(cached);
      setLoading(false);
      setErrorMsg("");
      return;
    }
    setDetail(null);
    void loadContent(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.id, lang]);

  return (
    <div className="mx-auto max-w-[760px] space-y-5 pb-6" data-testid="learn-detail-screen">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBack}
          aria-label={dict.nav.pelajari}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{dict.nav.pelajari}</span>
        </button>
      </div>

      {/* Title Card */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-950/8">
        <div className="flex items-center gap-3.5">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"
            aria-hidden="true"
          >
            <ProblemGlyph problemId={problem.id} className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {problem.title}
            </h1>
            {problem.subtitle && (
              <p className="text-base text-slate-600">
                {problem.subtitle}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Skeleton Loading */}
      {loading && (
        <div className="space-y-4" data-testid="learn-detail-skeleton" aria-busy="true">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-3"
            >
              <div className="h-6 w-1/3 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded-lg bg-slate-200" />
              <div className="h-4 w-5/6 animate-pulse rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && errorMsg && (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-rose-200 space-y-4">
          <p className="text-base font-semibold text-rose-800">
            {errorMsg}
          </p>
          <button
            type="button"
            onClick={() => void loadContent(true)}
            aria-label={dict.learn.reloadBtn}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-base font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{dict.learn.reloadBtn}</span>
          </button>
        </div>
      )}

      {/* Loaded Guide Sections */}
      {!loading && detail && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">
              {dict.learn.detailSigns}
            </h2>
            <ul className="space-y-2">
              {detail.signs.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-slate-700"
                >
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">
              {dict.learn.detailCauses}
            </h2>
            <ul className="space-y-2">
              {detail.causes.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-slate-700"
                >
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-200/80 space-y-2.5">
            <h2 className="text-lg font-bold text-emerald-950">
              {dict.learn.detailSolutions}
            </h2>
            <ul className="space-y-2.5">
              {detail.solutions.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-slate-800"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/8 space-y-2.5">
            <h2 className="text-lg font-bold text-slate-900">
              {dict.learn.detailPrevention}
            </h2>
            <ul className="space-y-2">
              {detail.prevention.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-slate-700"
                >
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* CTA: Cek tanamanku */}
      <button
        type="button"
        onClick={onStartScan}
        aria-label={dict.learn.checkMyPlantBtn}
        className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
      >
        <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{dict.learn.checkMyPlantBtn}</span>
      </button>
    </div>
  );
};
