import React, { useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Mic, MicOff, Send } from "lucide-react";
import { getSpeechLocale, getTranslations } from "../i18n/translations";
import {
  askPlantDoctor,
  fetchPlantRecommendations,
  PlantApiError,
} from "../services/plantApi";
import type {
  AppLanguage,
  ChatMessage,
  PlantDifficulty,
  PlantRecommendation,
  WishlistPlant,
} from "../types/plant";

interface LearnTabProps {
  lang: AppLanguage;
  wishlist: WishlistPlant[];
  chatInputRef?: React.RefObject<HTMLInputElement | null>;
  onOpenProblem: (problemId: string) => void;
  onSaveToWishlist: (rec: PlantRecommendation) => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor():
  | (new () => BrowserSpeechRecognition)
  | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  const ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  return typeof ctor === "function"
    ? (ctor as new () => BrowserSpeechRecognition)
    : null;
}

function getDifficultyBadgeClass(difficulty: PlantDifficulty): string {
  switch (difficulty) {
    case "Mudah":
      return "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200";
    case "Sedang":
      return "bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-200";
    case "Sulit":
      return "bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200";
  }
}

export const LearnTab: React.FC<LearnTabProps> = ({
  lang,
  wishlist,
  chatInputRef,
  onOpenProblem,
  onSaveToWishlist,
}) => {
  const dict = getTranslations(lang);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [questionInput, setQuestionInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [chatError, setChatError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const speechSupported = useMemo(() => getSpeechRecognitionCtor() !== null, []);

  const [openRecipeId, setOpenRecipeId] = useState<string | null>(
    dict.learn.recipes[0]?.id ?? null
  );

  const [place, setPlace] = useState<string>("Teras");
  const [careTime, setCareTime] = useState<string>("Sedang");
  const [purpose, setPurpose] = useState<string>("Hiasan");
  const [recommendations, setRecommendations] = useState<PlantRecommendation[]>([]);
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendError, setRecommendError] = useState("");

  const savedNames = useMemo(
    () => new Set(wishlist.map((w) => w.name.toLowerCase())),
    [wishlist]
  );

  const handleSendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isAsking) return;

    const userMsg: ChatMessage = { role: "user", text: trimmed };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setQuestionInput("");
    setChatError("");
    setIsAsking(true);

    try {
      const answer = await askPlantDoctor({
        question: trimmed,
        history: chatMessages,
        language: lang,
      });
      setChatMessages([...nextHistory, { role: "doctor", text: answer }]);
    } catch (err) {
      setChatError(
        err instanceof PlantApiError && err.message ? err.message : dict.error.server
      );
    } finally {
      setIsAsking(false);
    }
  };

  const handleToggleVoice = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = getSpeechLocale(lang);
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setQuestionInput(transcript);
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleFindRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecommending) return;

    setIsRecommending(true);
    setRecommendError("");

    try {
      const items = await fetchPlantRecommendations({
        place,
        careTime,
        purpose,
        language: lang,
      });
      setRecommendations(items);
    } catch (err) {
      setRecommendError(
        err instanceof PlantApiError && err.message ? err.message : dict.error.server
      );
    } finally {
      setIsRecommending(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="learn-tab">
      <header className="px-1 pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-[#e8efe9]">
          {dict.learn.title}
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
          {dict.learn.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Right Column on Desktop (sticky scrollable chat) */}
        <div className="lg:col-span-5 lg:order-2 lg:sticky lg:top-6">
          <section
            aria-labelledby="general-chat-heading"
            className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/5 space-y-4 lg:max-h-[calc(100vh-3.5rem)] dark:bg-[#18201c] dark:ring-white/10"
            data-testid="general-chat-section"
          >
            <h2
              id="general-chat-heading"
              className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]"
            >
              {dict.learn.chatTitle}
            </h2>

            <div className="flex flex-wrap gap-2">
              {dict.learn.quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isAsking}
                  aria-label={chip}
                  onClick={() => void handleSendQuestion(chip)}
                  className="min-h-[44px] rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-left text-sm font-medium text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="space-y-3 overflow-y-auto pr-0.5 lg:flex-1">
              {chatMessages.length > 0 && (
                <div className="space-y-3" data-testid="general-chat-messages">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl px-4 py-3 text-base leading-relaxed ${
                        msg.role === "user"
                          ? "ml-6 bg-emerald-600 text-white"
                          : "mr-4 bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-slate-100"
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>
              )}

              {isAsking && (
                <div
                  className="mr-6 rounded-2xl bg-slate-100 p-4 space-y-2 dark:bg-white/10"
                  data-testid="chat-skeleton"
                  aria-busy="true"
                >
                  <div className="h-4 w-5/6 animate-pulse rounded bg-slate-300 dark:bg-white/20" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-300 dark:bg-white/20" />
                </div>
              )}

              {chatError && (
                <p className="text-base font-semibold text-rose-700 dark:text-rose-400" role="alert">
                  {chatError}
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendQuestion(questionInput);
              }}
              className="flex gap-2 pt-1"
            >
              <label htmlFor="general-chat-input" className="sr-only">
                {dict.learn.chatPlaceholder}
              </label>
              <input
                ref={chatInputRef}
                id="general-chat-input"
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                maxLength={250}
                placeholder={dict.learn.chatPlaceholder}
                className="min-h-[50px] min-w-0 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100 dark:border-white/15 dark:bg-white/5 dark:text-[#e8efe9] dark:placeholder:text-slate-400"
              />

              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={
                    isListening ? dict.learn.voiceStopLabel : dict.learn.voiceStartLabel
                  }
                  className={`inline-flex min-h-[50px] min-w-[50px] shrink-0 items-center justify-center rounded-2xl border transition-colors focus-visible:outline-none focus-visible:ring-4 ${
                    isListening
                      ? "border-rose-500 bg-rose-600 text-white focus-visible:ring-rose-200"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 focus-visible:ring-emerald-200"
                  }`}
                >
                  {isListening ? (
                    <MicOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Mic className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={isAsking || !questionInput.trim()}
                aria-label={dict.result.chatSendLabel}
                className="inline-flex min-h-[50px] min-w-[52px] shrink-0 items-center justify-center rounded-2xl bg-emerald-600 px-3.5 text-white transition-colors hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>

        {/* Left Column on Desktop (Problems, Kitchen Recipes, Plant Recommender) */}
        <div className="space-y-7 lg:col-span-7 lg:order-1">
          {/* b) Masalah Umum Tanaman (8 cards: 2 col mobile, 4 col tablet/desktop) */}
          <section aria-labelledby="common-problems-heading" className="space-y-3">
            <h2
              id="common-problems-heading"
              className="px-1 text-xl font-bold text-slate-900 dark:text-[#e8efe9]"
            >
              {dict.learn.problemsTitle}
            </h2>
            <div
              className="grid grid-cols-2 gap-3 md:grid-cols-4"
              data-testid="common-problems-grid"
            >
              {dict.learn.problems.map((problem) => (
                <button
                  key={problem.id}
                  type="button"
                  onClick={() => onOpenProblem(problem.id)}
                  aria-label={problem.title}
                  className="flex min-h-[92px] flex-col items-start justify-center rounded-3xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200/80 transition-all hover:ring-emerald-300 hover:shadow-md active:scale-[0.98] dark:bg-[#18201c] dark:ring-white/10 dark:hover:ring-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                >
                  <span className="text-2xl" aria-hidden="true">
                    {problem.emoji}
                  </span>
                  <span className="mt-1.5 text-base font-bold text-slate-900 leading-snug dark:text-[#e8efe9]">
                    {problem.title}
                  </span>
                  {problem.subtitle && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {problem.subtitle}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* c) Resep Alami dari Dapur */}
          <section aria-labelledby="kitchen-recipes-heading" className="space-y-3">
            <h2
              id="kitchen-recipes-heading"
              className="px-1 text-xl font-bold text-slate-900 dark:text-[#e8efe9]"
            >
              {dict.learn.recipesTitle}
            </h2>
            <div
              className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 items-start"
              data-testid="kitchen-recipes-list"
            >
              {dict.learn.recipes.map((recipe) => {
                const isOpen = openRecipeId === recipe.id;
                return (
                  <article
                    key={recipe.id}
                    className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80 dark:bg-[#18201c] dark:ring-white/10"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={recipe.title}
                      onClick={() => setOpenRecipeId(isOpen ? null : recipe.id)}
                      className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-emerald-50/40 dark:hover:bg-white/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="text-2xl shrink-0" aria-hidden="true">
                          {recipe.emoji}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 dark:text-[#e8efe9]">
                            {recipe.title}
                          </h3>
                          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            {recipe.target}
                          </p>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp
                          className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4 space-y-3 text-sm text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {dict.learn.ingredientsLabel}
                          </p>
                          <ul className="mt-1 space-y-1">
                            {recipe.ingredients.map((ing, i) => (
                              <li key={i}>• {ing}</li>
                            ))}
                          </ul>
                        </div>

                        <p>
                          <strong className="text-slate-900 dark:text-white">
                            {dict.learn.dosageLabel}
                          </strong>{" "}
                          {recipe.dosage}
                        </p>

                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {dict.learn.stepsLabel}
                          </p>
                          <ol className="mt-1 space-y-1">
                            {recipe.steps.map((st, i) => (
                              <li key={i}>
                                <strong className="text-emerald-800 dark:text-emerald-300">
                                  {i + 1}.
                                </strong>{" "}
                                {st}
                              </li>
                            ))}
                          </ol>
                        </div>

                        <p>
                          <strong className="text-slate-900 dark:text-white">
                            {dict.learn.usageLabel}
                          </strong>{" "}
                          {recipe.usage}
                        </p>

                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
                          ⚠️ {recipe.safetyNote}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* d) Cari Tanaman yang Cocok untukku */}
          <section
            aria-labelledby="recommend-heading"
            className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-emerald-950/5 space-y-4 dark:bg-[#18201c] dark:ring-white/10"
            data-testid="recommend-section"
          >
            <div>
              <h2
                id="recommend-heading"
                className="text-xl font-bold text-slate-900 dark:text-[#e8efe9]"
              >
                {dict.learn.recommendTitle}
              </h2>
              <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
                {dict.learn.recommendSubtitle}
              </p>
            </div>

            <form onSubmit={handleFindRecommendations} className="space-y-4">
              <div className="space-y-2">
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {dict.learn.q1Label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {dict.learn.q1Options.map((opt) => {
                    const active = place === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        aria-label={opt.label}
                        onClick={() => setPlace(opt.value)}
                        className={`min-h-[44px] rounded-2xl border px-3.5 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          active
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-emerald-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {dict.learn.q2Label}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {dict.learn.q2Options.map((opt) => {
                    const active = careTime === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        aria-label={opt.label}
                        onClick={() => setCareTime(opt.value)}
                        className={`min-h-[44px] rounded-2xl border px-3 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          active
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-emerald-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {dict.learn.q3Label}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {dict.learn.q3Options.map((opt) => {
                    const active = purpose === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        aria-label={opt.label}
                        onClick={() => setPurpose(opt.value)}
                        className={`min-h-[44px] rounded-2xl border px-3 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          active
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-emerald-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={isRecommending}
                aria-label={dict.learn.recommendBtn}
                data-testid="recommend-submit-button"
                className="flex min-h-[54px] w-full items-center justify-center rounded-3xl bg-emerald-600 px-6 py-3.5 text-lg font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                {isRecommending ? dict.learn.recommendLoading : dict.learn.recommendBtn}
              </button>
            </form>

            {isRecommending && (
              <div className="space-y-3 pt-2" data-testid="recommend-skeleton" aria-busy="true">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/5"
                  >
                    <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-white/10" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
                  </div>
                ))}
              </div>
            )}

            {recommendError && (
              <p className="text-base font-semibold text-rose-700 dark:text-rose-400" role="alert">
                {recommendError}
              </p>
            )}

            {!isRecommending && recommendations.length > 0 && (
              <div
                className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2"
                data-testid="recommend-results"
              >
                {recommendations.map((rec, idx) => {
                  const isSaved = savedNames.has(rec.name.toLowerCase());
                  return (
                    <article
                      key={`${rec.name}-${idx}`}
                      className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-lg font-extrabold text-slate-900 dark:text-[#e8efe9]">
                              {rec.name}
                            </h3>
                            {rec.latinName && (
                              <p className="font-latin text-sm italic text-slate-500 dark:text-slate-400">
                                {rec.latinName}
                              </p>
                            )}
                          </div>
                          <span
                            className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold ${getDifficultyBadgeClass(
                              rec.difficulty
                            )}`}
                          >
                            {dict.garden.difficultyLabels[rec.difficulty]}
                          </span>
                        </div>

                        <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                          {rec.reason}
                        </p>
                        <p className="text-sm font-medium text-emerald-900 dark:text-emerald-300">
                          💧 {rec.careSummary}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() => onSaveToWishlist(rec)}
                        aria-label={isSaved ? dict.learn.savedPlanBtn : dict.learn.savePlanBtn}
                        className={`min-h-[46px] w-full rounded-2xl px-4 py-2 text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          isSaved
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                            : "border border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-white/10 dark:text-emerald-100 dark:hover:bg-white/20"
                        }`}
                      >
                        {isSaved ? dict.learn.savedPlanBtn : dict.learn.savePlanBtn}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
