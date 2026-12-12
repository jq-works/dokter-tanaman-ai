import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Leaf, Moon, Sun } from "lucide-react";
import { AnalyzingScreen } from "./components/AnalyzingScreen";
import { BottomNav } from "./components/BottomNav";
import { DesktopScanModal } from "./components/DesktopScanModal";
import { DesktopSidebar } from "./components/DesktopSidebar";
import { ErrorScreen } from "./components/ErrorScreen";
import { GardenTab } from "./components/GardenTab";
import { HomeTab } from "./components/HomeTab";
import { LearnDetailScreen } from "./components/LearnDetailScreen";
import { LearnTab } from "./components/LearnTab";
import { PlantDetailScreen } from "./components/PlantDetailScreen";
import {
  ResultScreen,
  ResultStickyBar,
  type SpeakingSection,
} from "./components/ResultScreen";
import { SaveToGardenSheet } from "./components/SaveToGardenSheet";
import { ScanGuideScreen, ScanReviewScreen } from "./components/ScanFlowScreens";
import { SettingsTab } from "./components/SettingsTab";
import { usePWAInstall } from "./hooks/usePWAInstall";
import { getSpeechLocale, getTranslations } from "./i18n/translations";
import {
  diagnosePlantPhoto,
  fetchCarePlan,
  PlantApiError,
} from "./services/plantApi";
import {
  fetchWeatherByCity,
  fetchWeatherByCoords,
} from "./services/weatherService";
import type {
  AchievementId,
  AppErrorState,
  AppLanguage,
  AppTab,
  AppViewMode,
  DailyTask,
  GardenCheckRecord,
  GardenLocation,
  GardenNote,
  GardenPlant,
  HistoryItem,
  PlantDiagnosis,
  PlantRecommendation,
  PreviousCheckContext,
  UserProgress,
  WeatherData,
  WishlistPlant,
} from "./types/plant";
import {
  clearAllAppStorage,
  loadCachedWeather,
  loadGardenPlants,
  loadLastWeatherLocation,
  loadProgress,
  loadPwaBannerDismissed,
  loadSettings,
  loadWishlistPlants,
  saveGardenPlants,
  saveProgress,
  savePwaBannerDismissed,
  saveSettings,
  saveWishlistPlants,
} from "./utils/appStorage";
import {
  ACHIEVEMENTS,
  calculateStreak,
  compareCheckProgress,
  evaluateAchievements,
  generateDailyTasks,
  getLatestCheck,
  isRainPredicted,
  toLocalDateKey,
  type BackupBundle,
} from "./utils/gardenLogic";
import {
  addHistoryRecord,
  clearHistoryStorage,
  loadHistory,
  saveHistoryList,
  updateHistoryCheckedSteps,
} from "./utils/historyStorage";
import { preparePlantImage, type PreparedImage } from "./utils/imageUtils";
import { getCommonProblems } from "./utils/learnCatalog";
import { buildShareText, buildSpeechSegments, generateIcsContent } from "./utils/plantLogic";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function viewToHash(view: AppViewMode): string {
  switch (view.type) {
    case "tab":
      return `#/${view.tab}`;
    case "plant_detail":
      return `#/tanaman/${encodeURIComponent(view.plantId)}`;
    case "learn_detail":
      return `#/pelajari/${encodeURIComponent(view.problemId)}`;
    case "scan_guide":
      return view.targetPlantId
        ? `#/scan/${encodeURIComponent(view.targetPlantId)}`
        : "#/scan";
    case "scan_review":
      return view.targetPlantId
        ? `#/tinjau/${encodeURIComponent(view.targetPlantId)}`
        : "#/tinjau";
    case "analyzing":
      return view.targetPlantId
        ? `#/analisis/${encodeURIComponent(view.targetPlantId)}`
        : "#/analisis";
    case "result":
      return "#/hasil";
    case "error":
      return view.targetPlantId
        ? `#/error/${encodeURIComponent(view.targetPlantId)}`
        : "#/error";
  }
}

function parseHashToView(hash: string): AppViewMode {
  const clean = hash.replace(/^#\/?/, "").trim();
  if (!clean || clean === "beranda") return { type: "tab", tab: "beranda" };
  if (clean === "kebunku") return { type: "tab", tab: "kebunku" };
  if (clean.startsWith("tanaman/")) {
    const plantId = decodeURIComponent(clean.slice("tanaman/".length));
    if (plantId) return { type: "plant_detail", plantId };
    return { type: "tab", tab: "kebunku" };
  }
  if (clean.startsWith("kebunku/")) {
    const plantId = decodeURIComponent(clean.slice("kebunku/".length));
    if (plantId) return { type: "plant_detail", plantId };
    return { type: "tab", tab: "kebunku" };
  }
  if (clean === "pelajari") return { type: "tab", tab: "pelajari" };
  if (clean.startsWith("pelajari/")) {
    const problemId = decodeURIComponent(clean.slice("pelajari/".length));
    if (problemId) return { type: "learn_detail", problemId };
    return { type: "tab", tab: "pelajari" };
  }
  if (clean === "lainnya") return { type: "tab", tab: "lainnya" };
  if (clean === "scan") return { type: "scan_guide" };
  if (clean.startsWith("scan/")) {
    return {
      type: "scan_guide",
      targetPlantId: decodeURIComponent(clean.slice("scan/".length)),
    };
  }
  if (clean === "tinjau") return { type: "scan_review" };
  if (clean.startsWith("tinjau/")) {
    return {
      type: "scan_review",
      targetPlantId: decodeURIComponent(clean.slice("tinjau/".length)),
    };
  }
  if (clean === "analisis") return { type: "analyzing" };
  if (clean.startsWith("analisis/")) {
    return {
      type: "analyzing",
      targetPlantId: decodeURIComponent(clean.slice("analisis/".length)),
    };
  }
  if (clean === "hasil") return { type: "result" };
  if (clean === "error") return { type: "error" };
  if (clean.startsWith("error/")) {
    return {
      type: "error",
      targetPlantId: decodeURIComponent(clean.slice("error/".length)),
    };
  }
  return { type: "tab", tab: "beranda" };
}

function extractPreparedFromDataUrl(dataUrl: string): PreparedImage | null {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx < 0) return null;
  const base64 = dataUrl.slice(commaIdx + 1);
  if (!base64) return null;
  return {
    base64,
    mimeType: "image/jpeg",
    previewDataUrl: dataUrl,
    thumbnailDataUrl: dataUrl,
    isDark: false,
  };
}

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>(() =>
    typeof window !== "undefined"
      ? parseHashToView(window.location.hash)
      : { type: "tab", tab: "beranda" }
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [gardenPlants, setGardenPlants] = useState<GardenPlant[]>(() =>
    loadGardenPlants()
  );
  const [wishlist, setWishlist] = useState<WishlistPlant[]>(() =>
    loadWishlistPlants()
  );
  const [settings, setSettings] = useState(() => loadSettings());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  const pwa = usePWAInstall();
  const [pwaDismissed, setPwaDismissed] = useState<boolean>(() =>
    loadPwaBannerDismissed()
  );

  const [weather, setWeather] = useState<WeatherData | null>(() =>
    loadCachedWeather()
  );
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [showCityInput, setShowCityInput] = useState(false);

  const [complaint, setComplaint] = useState("");
  const [pendingImage, setPendingImage] = useState<PreparedImage | null>(null);
  const [activeImageUrl, setActiveImageUrl] = useState("");
  const [activeThumbnail, setActiveThumbnail] = useState("");
  const [activeDiagnosis, setActiveDiagnosis] = useState<PlantDiagnosis | null>(
    null
  );
  const [activeCreatedAt, setActiveCreatedAt] = useState<number | undefined>(
    undefined
  );
  const [activePreviousCheck, setActivePreviousCheck] = useState<
    PreviousCheckContext | undefined
  >(undefined);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [savedPlantId, setSavedPlantId] = useState<string | undefined>(undefined);
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([]);
  const [errorState, setErrorState] = useState<AppErrorState | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const [desktopScanTargetId, setDesktopScanTargetId] = useState<
    string | undefined
  >(undefined);
  const [desktopScanOpen, setDesktopScanOpen] = useState(false);

  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [isSavingGarden, setIsSavingGarden] = useState(false);
  const [achievementToast, setAchievementToast] = useState<AchievementId | null>(
    null
  );

  // Result shared bar/panel states (speech, reminder, share)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingSection, setSpeakingSection] = useState<SpeakingSection>(null);
  const [speechNotice, setSpeechNotice] = useState("");
  const [reminderSaved, setReminderSaved] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");

  const pendingImageRef = useRef<PreparedImage | null>(null);
  const activeDiagnosisRef = useRef<PlantDiagnosis | null>(null);
  const activePreviousCheckRef = useRef<PreviousCheckContext | undefined>(
    undefined
  );
  const errorStateRef = useRef<AppErrorState | null>(null);
  const ignoreNextHashRef = useRef<string | null>(null);
  const learnChatInputRef = useRef<HTMLInputElement | null>(null);
  const speechSessionRef = useRef(0);

  const lang: AppLanguage = settings.language;
  const dict = getTranslations(lang);
  const localizedProblems = useMemo(() => getCommonProblems(lang), [lang]);

  // Ensure root font-size is untouched (no font-size setting per BAGIAN 6)
  useEffect(() => {
    document.documentElement.style.fontSize = "";
  }, []);

  // Listen to OS color-scheme changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const resolvedDark =
    settings.theme === "dark" || (settings.theme === "system" && systemDark);

  // Sync `.dark` class and `<html lang>` attribute
  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedDark);
    document.documentElement.lang = lang === "en" ? "en" : "id";
  }, [lang, resolvedDark]);

  // Stop speech cleanly on unmount or diagnosis change
  const stopSpeech = useCallback(() => {
    speechSessionRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingSection(null);
  }, []);

  // Refresh stale weather silently ONLY if user previously saved a location (never auto-call geolocation)
  useEffect(() => {
    if (weather) return;
    const savedLoc = loadLastWeatherLocation();
    if (!savedLoc) return;

    let cancelled = false;
    setWeatherLoading(true);
    void fetchWeatherByCoords(
      savedLoc.latitude,
      savedLoc.longitude,
      savedLoc.locationName
    )
      .then((fresh) => {
        if (!cancelled) {
          setWeather(fresh);
          setWeatherError("");
        }
      })
      .catch(() => {
        // Keep silent if offline / refresh failed
      })
      .finally(() => {
        if (!cancelled) {
          setWeatherLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [weather]);

  const navigate = useCallback(
    (nextView: AppViewMode, options?: { replace?: boolean }) => {
      if (nextView.type !== "result") {
        stopSpeech();
      }
      const nextHash = viewToHash(nextView);
      setViewMode(nextView);
      if (typeof window !== "undefined" && window.location.hash !== nextHash) {
        if (options?.replace) {
          window.history.replaceState(null, "", nextHash);
        } else {
          ignoreNextHashRef.current = nextHash;
          window.location.hash = nextHash;
        }
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [stopSpeech]
  );

  // Ensure initial hash exists
  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      window.history.replaceState(null, "", "#/beranda");
    }
  }, []);

  // Listen to browser hashchange (hardware Back/Forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      if (
        ignoreNextHashRef.current &&
        window.location.hash === ignoreNextHashRef.current
      ) {
        ignoreNextHashRef.current = null;
        return;
      }
      ignoreNextHashRef.current = null;

      const parsed = parseHashToView(window.location.hash);

      if (parsed.type === "result" && !activeDiagnosisRef.current) {
        navigate({ type: "tab", tab: "beranda" }, { replace: true });
        return;
      }
      if (
        (parsed.type === "scan_review" || parsed.type === "analyzing") &&
        !pendingImageRef.current
      ) {
        navigate(
          { type: "scan_guide", targetPlantId: parsed.targetPlantId },
          { replace: true }
        );
        return;
      }
      if (parsed.type === "error" && !errorStateRef.current) {
        navigate({ type: "tab", tab: "beranda" }, { replace: true });
        return;
      }

      if (parsed.type !== "result") {
        stopSpeech();
      }
      setShowSaveSheet(false);
      setViewMode(parsed);
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [navigate, stopSpeech]);

  // Guard invalid detail or result state
  useEffect(() => {
    if (viewMode.type === "result" && !activeDiagnosisRef.current) {
      navigate({ type: "tab", tab: "beranda" }, { replace: true });
    } else if (
      (viewMode.type === "scan_review" || viewMode.type === "analyzing") &&
      !pendingImageRef.current
    ) {
      navigate(
        { type: "scan_guide", targetPlantId: viewMode.targetPlantId },
        { replace: true }
      );
    } else if (viewMode.type === "error" && !errorStateRef.current) {
      navigate({ type: "tab", tab: "beranda" }, { replace: true });
    } else if (
      viewMode.type === "plant_detail" &&
      !gardenPlants.some((p) => p.id === viewMode.plantId)
    ) {
      navigate({ type: "tab", tab: "kebunku" }, { replace: true });
    } else if (
      viewMode.type === "learn_detail" &&
      !localizedProblems.some((p) => p.id === viewMode.problemId)
    ) {
      navigate({ type: "tab", tab: "pelajari" }, { replace: true });
    }
  }, [gardenPlants, localizedProblems, navigate, viewMode]);

  const applyProgressAndCheckAchievements = useCallback(
    (nextProgress: UserProgress, currentPlants: GardenPlant[]) => {
      const { nextProgress: evaluated, newlyUnlocked } = evaluateAchievements(
        nextProgress,
        currentPlants
      );
      const saved = saveProgress(evaluated);
      setProgress(saved);
      if (newlyUnlocked.length > 0) {
        setAchievementToast(newlyUnlocked[0]);
        window.setTimeout(() => {
          setAchievementToast((prev) =>
            prev === newlyUnlocked[0] ? null : prev
          );
        }, 4500);
      }
      return saved;
    },
    []
  );

  const runAnalysis = useCallback(
    async (
      prepared: PreparedImage,
      complaintText: string,
      options?: {
        isRetry?: boolean;
        targetPlantId?: string;
        previousCheck?: PreviousCheckContext;
      }
    ) => {
      stopSpeech();
      setDesktopScanOpen(false);
      setActiveImageUrl(prepared.previewDataUrl);
      setActiveThumbnail(prepared.thumbnailDataUrl);
      const prevCtx = options?.previousCheck ?? activePreviousCheckRef.current;
      activePreviousCheckRef.current = prevCtx;
      setActivePreviousCheck(prevCtx);
      errorStateRef.current = null;
      setErrorState(null);
      setIsRetrying(Boolean(options?.isRetry));
      navigate({ type: "analyzing", targetPlantId: options?.targetPlantId });

      try {
        const diagnosis = await diagnosePlantPhoto({
          imageBase64: prepared.base64,
          mimeType: prepared.mimeType,
          complaint: complaintText.trim() || undefined,
          language: lang,
          previousCheck: prevCtx
            ? {
                plantName: prevCtx.plantName,
                problem: prevCtx.problem,
                status: prevCtx.status,
                date: prevCtx.date,
              }
            : undefined,
          onRetrying: () => setIsRetrying(true),
        });

        setIsRetrying(false);
        activeDiagnosisRef.current = diagnosis;
        setActiveDiagnosis(diagnosis);
        const now = Date.now();
        setActiveCreatedAt(now);
        const initialChecks = diagnosis.todaySteps.map(() => false);
        setCheckedSteps(initialChecks);

        if (diagnosis.isPlant) {
          const todayKey = toLocalDateKey(new Date(now));
          let linkedPlantId = options?.targetPlantId;
          let updatedPlants = gardenPlants;
          let improvedThisScan = diagnosis.progress === "membaik";

          if (linkedPlantId) {
            const existing = gardenPlants.find((p) => p.id === linkedPlantId);
            if (existing) {
              const latestPrev = [...existing.checks].sort(
                (a, b) => b.date - a.date
              )[0];
              const comparison = compareCheckProgress(
                diagnosis.status,
                latestPrev?.status,
                lang
              );
              if (comparison.kind === "improved") {
                improvedThisScan = true;
              }

              const newCheck: GardenCheckRecord = {
                id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
                date: now,
                thumbnail: prepared.thumbnailDataUrl,
                status: diagnosis.status,
                problem: diagnosis.problem,
                explanation: diagnosis.explanation,
                recheckDays: diagnosis.recheckDays,
                diagnosis,
              };

              updatedPlants = gardenPlants.map((p) =>
                p.id === linkedPlantId
                  ? {
                      ...p,
                      thumbnail: prepared.thumbnailDataUrl,
                      checks: [...p.checks, newCheck],
                    }
                  : p
              );
              saveGardenPlants(updatedPlants);
              setGardenPlants(updatedPlants);
            } else {
              linkedPlantId = undefined;
            }
          }

          setSavedPlantId(linkedPlantId);

          const newRecord: HistoryItem = {
            id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
            createdAt: now,
            thumbnail: prepared.thumbnailDataUrl,
            complaint: complaintText.trim() || undefined,
            diagnosis,
            checkedSteps: initialChecks,
            gardenPlantId: linkedPlantId,
            previousCheck: prevCtx,
          };
          const updatedHistory = addHistoryRecord(newRecord);
          setHistory(updatedHistory);
          setActiveHistoryId(newRecord.id);

          const existingRechecks =
            progress.completedRechecksByDay[todayKey] ?? [];
          const nextRechecks =
            linkedPlantId && !existingRechecks.includes(linkedPlantId)
              ? [...existingRechecks, linkedPlantId]
              : existingRechecks;

          const nextProgress: UserProgress = {
            ...progress,
            totalScans: progress.totalScans + 1,
            hasImprovedPlant: progress.hasImprovedPlant || improvedThisScan,
            activityDates: Array.from(
              new Set([...progress.activityDates, todayKey])
            ),
            completedRechecksByDay: {
              ...progress.completedRechecksByDay,
              [todayKey]: nextRechecks,
            },
          };
          applyProgressAndCheckAchievements(nextProgress, updatedPlants);
        } else {
          setActiveHistoryId(null);
          setSavedPlantId(undefined);
        }

        navigate({ type: "result" });
      } catch (err) {
        setIsRetrying(false);
        const mappedError: AppErrorState =
          err instanceof PlantApiError
            ? {
                kind: err.kind,
                message:
                  err.kind === "QUOTA"
                    ? dict.error.quota
                    : err.kind === "TIMEOUT"
                    ? dict.error.timeout
                    : err.kind === "offline"
                    ? dict.error.offline
                    : dict.error.server,
              }
            : {
                kind: "SERVER_ERROR",
                message: dict.error.server,
              };
        errorStateRef.current = mappedError;
        setErrorState(mappedError);
        navigate({ type: "error", targetPlantId: options?.targetPlantId });
      }
    },
    [
      applyProgressAndCheckAchievements,
      dict.error.offline,
      dict.error.quota,
      dict.error.server,
      dict.error.timeout,
      gardenPlants,
      lang,
      navigate,
      progress,
      stopSpeech,
    ]
  );

  const handleSelectPhotoForReview = async (
    file: File,
    targetPlantId?: string,
    viaDesktopModal: boolean = false
  ) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      setDesktopScanOpen(false);
      const err: AppErrorState = {
        kind: "file_too_large",
        message: dict.error.fileTooLarge,
      };
      errorStateRef.current = err;
      setErrorState(err);
      navigate({ type: "error", targetPlantId });
      return;
    }

    try {
      const prepared = await preparePlantImage(file);
      pendingImageRef.current = prepared;
      setPendingImage(prepared);
      if (!viaDesktopModal) {
        navigate({ type: "scan_review", targetPlantId });
      }
    } catch {
      setDesktopScanOpen(false);
      const err: AppErrorState = {
        kind: "SERVER_ERROR",
        message: dict.error.unreadableImage,
      };
      errorStateRef.current = err;
      setErrorState(err);
      navigate({ type: "error", targetPlantId });
    }
  };

  const handleRetakeFromResult = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      const err: AppErrorState = {
        kind: "file_too_large",
        message: dict.error.fileTooLarge,
      };
      errorStateRef.current = err;
      setErrorState(err);
      navigate({ type: "error" });
      return;
    }
    try {
      const prepared = await preparePlantImage(file);
      pendingImageRef.current = prepared;
      setPendingImage(prepared);
      await runAnalysis(prepared, complaint, {
        targetPlantId: savedPlantId,
        previousCheck: activePreviousCheckRef.current,
      });
    } catch {
      const err: AppErrorState = {
        kind: "SERVER_ERROR",
        message: dict.error.unreadableImage,
      };
      errorStateRef.current = err;
      setErrorState(err);
      navigate({ type: "error" });
    }
  };

  const handleStartAnalyze = () => {
    const img = pendingImageRef.current ?? pendingImage;
    if (!img) return;
    const targetId =
      desktopScanOpen
        ? desktopScanTargetId
        : viewMode.type === "scan_review"
        ? viewMode.targetPlantId
        : undefined;
    void runAnalysis(img, complaint, {
      targetPlantId: targetId,
      previousCheck: activePreviousCheckRef.current,
    });
  };

  const handleCorrectPlantName = (correctName: string) => {
    const img =
      pendingImageRef.current ??
      pendingImage ??
      extractPreparedFromDataUrl(activeImageUrl);
    if (!img) return;

    const correctionNote = `Menurut pengguna, tanaman ini adalah: ${correctName}`;
    const mergedComplaint = complaint.trim()
      ? `${complaint.trim()}. ${correctionNote}`
      : correctionNote;
    setComplaint(mergedComplaint);
    pendingImageRef.current = img;
    setPendingImage(img);
    void runAnalysis(img, mergedComplaint, {
      targetPlantId: savedPlantId,
      previousCheck: activePreviousCheckRef.current,
    });
  };

  const handleRetry = () => {
    const targetId =
      viewMode.type === "error" ? viewMode.targetPlantId : undefined;
    const img = pendingImageRef.current ?? pendingImage;
    if (img) {
      void runAnalysis(img, complaint, {
        isRetry: true,
        targetPlantId: targetId,
        previousCheck: activePreviousCheckRef.current,
      });
    } else {
      navigate({ type: "scan_guide", targetPlantId: targetId });
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    stopSpeech();
    activeDiagnosisRef.current = item.diagnosis;
    activePreviousCheckRef.current = item.previousCheck;
    setActiveDiagnosis(item.diagnosis);
    setActiveImageUrl(item.thumbnail);
    setActiveThumbnail(item.thumbnail);
    setActiveCreatedAt(item.createdAt);
    setActivePreviousCheck(item.previousCheck);
    setActiveHistoryId(item.id);
    const linked =
      item.gardenPlantId &&
      gardenPlants.some((p) => p.id === item.gardenPlantId)
        ? item.gardenPlantId
        : undefined;
    setSavedPlantId(linked);
    setCheckedSteps(
      item.checkedSteps &&
        item.checkedSteps.length === item.diagnosis.todaySteps.length
        ? item.checkedSteps
        : item.diagnosis.todaySteps.map(() => false)
    );
    navigate({ type: "result" });
  };

  const handleStartScan = useCallback(
    (targetPlantId?: string, explicitPreviousCheck?: PreviousCheckContext) => {
      stopSpeech();
      setComplaint("");
      pendingImageRef.current = null;
      setPendingImage(null);
      errorStateRef.current = null;
      setErrorState(null);

      let prevContext = explicitPreviousCheck;
      if (!prevContext && targetPlantId) {
        const target = gardenPlants.find((p) => p.id === targetPlantId);
        if (target) {
          const latest = getLatestCheck(target);
          prevContext = {
            plantName: target.plantName,
            problem: latest?.problem || "",
            status: latest?.status || "perhatian",
            date: latest?.date || target.addedAt,
            thumbnail: latest?.thumbnail || target.thumbnail,
          };
        }
      }
      activePreviousCheckRef.current = prevContext;
      setActivePreviousCheck(prevContext);

      const isDesktop =
        typeof window !== "undefined" && window.innerWidth >= 1024;
      if (isDesktop) {
        setDesktopScanTargetId(targetPlantId);
        setDesktopScanOpen(true);
      } else {
        setDesktopScanOpen(false);
        navigate({ type: "scan_guide", targetPlantId });
      }
    },
    [gardenPlants, navigate, stopSpeech]
  );

  const handleRecheckFromResult = () => {
    if (!activeDiagnosis) return;
    const prevContext: PreviousCheckContext = {
      plantName: activeDiagnosis.plantName,
      problem: activeDiagnosis.problem,
      status: activeDiagnosis.status,
      date: activeCreatedAt ?? Date.now(),
      thumbnail: activeThumbnail || activeImageUrl,
    };
    handleStartScan(savedPlantId, prevContext);
  };

  const handleRecheckHistory = (item: HistoryItem) => {
    const prevContext: PreviousCheckContext = {
      plantName: item.diagnosis.plantName,
      problem: item.diagnosis.problem,
      status: item.diagnosis.status,
      date: item.createdAt,
      thumbnail: item.thumbnail,
    };
    const linkedPlantId =
      item.gardenPlantId &&
      gardenPlants.some((p) => p.id === item.gardenPlantId)
        ? item.gardenPlantId
        : undefined;
    handleStartScan(linkedPlantId, prevContext);
  };

  // Global desktop keyboard shortcuts: N = scan, / = ask on Pelajari, Esc = close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditing =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        Boolean(target?.isContentEditable);

      if (e.key === "Escape") {
        if (showSaveSheet) {
          setShowSaveSheet(false);
          return;
        }
        if (desktopScanOpen) {
          setDesktopScanOpen(false);
          return;
        }
        if (viewMode.type === "scan_guide" || viewMode.type === "scan_review") {
          navigate({ type: "tab", tab: "beranda" });
        }
        return;
      }

      if (isEditing) return;

      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        handleStartScan();
      } else if (e.key === "/") {
        e.preventDefault();
        setDesktopScanOpen(false);
        navigate({ type: "tab", tab: "pelajari" });
        window.setTimeout(() => {
          learnChatInputRef.current?.focus();
        }, 180);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [desktopScanOpen, handleStartScan, navigate, showSaveSheet, viewMode.type]);

  const handleToggleStep = (index: number) => {
    setCheckedSteps((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      if (activeHistoryId) {
        setHistory(updateHistoryCheckedSteps(activeHistoryId, next));
      }
      return next;
    });
  };

  const handleToggleSpeech = () => {
    if (!activeDiagnosis) return;
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setSpeechNotice(dict.result.speechUnsupported);
      globalThis.setTimeout(() => setSpeechNotice(""), 3500);
      return;
    }

    const synth = window.speechSynthesis;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    setSpeechNotice("");
    synth.cancel();
    const sessionId = speechSessionRef.current + 1;
    speechSessionRef.current = sessionId;

    const segments = buildSpeechSegments(activeDiagnosis, lang);
    if (segments.length === 0) return;

    const speechLocale = getSpeechLocale(lang);
    const voices = synth.getVoices();
    const preferredVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang === "en" ? "en" : "id")
    );

    const speakNext = (idx: number) => {
      if (speechSessionRef.current !== sessionId) return;
      if (idx >= segments.length) {
        setIsSpeaking(false);
        setSpeakingSection(null);
        return;
      }

      const seg = segments[idx];
      setSpeakingSection(seg.sectionId);
      const utterance = new SpeechSynthesisUtterance(seg.text);
      utterance.lang = speechLocale;
      utterance.rate = settings.speechSpeed === "slow" ? 0.75 : 0.95;
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.onend = () => speakNext(idx + 1);
      utterance.onerror = () => {
        if (speechSessionRef.current === sessionId) {
          setIsSpeaking(false);
          setSpeakingSection(null);
        }
      };
      synth.speak(utterance);
    };

    setIsSpeaking(true);
    speakNext(0);
  };

  const handleDownloadReminder = () => {
    if (!activeDiagnosis) return;
    const ics = generateIcsContent(
      activeDiagnosis.plantName,
      activeDiagnosis.recheckDays,
      new Date(),
      settings.reminderTime
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = (activeDiagnosis.plantName || "tanaman")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.href = url;
    link.download = `cek-${slug || "tanaman"}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setReminderSaved(true);
    window.setTimeout(() => setReminderSaved(false), 3500);
  };

  const handleShareText = async () => {
    if (!activeDiagnosis) return;
    const text = buildShareText(activeDiagnosis, lang);
    setShareFeedback("");

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function"
      ) {
        await navigator.share({
          title: `${dict.brandName}: ${activeDiagnosis.plantName}`,
          text,
        });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setShareFeedback(dict.result.shareCopied);
      window.setTimeout(() => setShareFeedback(""), 3500);
    } catch {
      setShareFeedback(dict.result.shareCopyFailed);
      window.setTimeout(() => setShareFeedback(""), 3500);
    }
  };

  const handleSaveToGarden = async (
    nickname: string,
    location: GardenLocation
  ) => {
    if (!activeDiagnosis || !activeDiagnosis.isPlant) return;
    setIsSavingGarden(true);

    try {
      const carePlan = await fetchCarePlan({
        plantName: activeDiagnosis.plantName,
        latinName: activeDiagnosis.latinName,
        location,
        language: lang,
      });

      const now = Date.now();
      const newPlantId = `plant-${now}-${Math.random().toString(36).slice(2, 7)}`;
      const thumbnail = activeThumbnail || activeImageUrl;
      const firstCheck: GardenCheckRecord = {
        id: `check-${now}`,
        date: now,
        thumbnail,
        status: activeDiagnosis.status,
        problem: activeDiagnosis.problem,
        explanation: activeDiagnosis.explanation,
        recheckDays: activeDiagnosis.recheckDays,
        diagnosis: activeDiagnosis,
      };

      const newPlant: GardenPlant = {
        id: newPlantId,
        nickname,
        plantName: activeDiagnosis.plantName || nickname,
        latinName: activeDiagnosis.latinName || "",
        thumbnail,
        location,
        addedAt: now,
        checks: [firstCheck],
        notes: [],
        carePlan,
        lastWateredAt: now,
        lastFertilizedAt: now,
      };

      const nextPlants = [newPlant, ...gardenPlants];
      saveGardenPlants(nextPlants);
      setGardenPlants(nextPlants);
      setSavedPlantId(newPlantId);

      if (activeHistoryId) {
        const nextHistory = history.map((h) =>
          h.id === activeHistoryId ? { ...h, gardenPlantId: newPlantId } : h
        );
        saveHistoryList(nextHistory);
        setHistory(nextHistory);
      }

      applyProgressAndCheckAchievements(progress, nextPlants);
      setShowSaveSheet(false);
    } finally {
      setIsSavingGarden(false);
    }
  };

  const handleMarkWatered = (plantId: string) => {
    const now = Date.now();
    const todayKey = toLocalDateKey(new Date(now));
    const nextPlants = gardenPlants.map((p) =>
      p.id === plantId ? { ...p, lastWateredAt: now } : p
    );
    saveGardenPlants(nextPlants);
    setGardenPlants(nextPlants);

    const nextProgress: UserProgress = {
      ...progress,
      wateringCount: progress.wateringCount + 1,
      activityDates: Array.from(new Set([...progress.activityDates, todayKey])),
    };
    applyProgressAndCheckAchievements(nextProgress, nextPlants);
  };

  const handleMarkFertilized = (plantId: string) => {
    const now = Date.now();
    const todayKey = toLocalDateKey(new Date(now));
    const nextPlants = gardenPlants.map((p) =>
      p.id === plantId ? { ...p, lastFertilizedAt: now } : p
    );
    saveGardenPlants(nextPlants);
    setGardenPlants(nextPlants);

    const nextProgress: UserProgress = {
      ...progress,
      activityDates: Array.from(new Set([...progress.activityDates, todayKey])),
    };
    applyProgressAndCheckAchievements(nextProgress, nextPlants);
  };

  const handleAddPlantNote = (plantId: string, text: string) => {
    const now = Date.now();
    const newNote: GardenNote = {
      id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
      date: now,
      text: text.trim(),
    };
    const nextPlants = gardenPlants.map((p) =>
      p.id === plantId ? { ...p, notes: [newNote, ...(p.notes ?? [])] } : p
    );
    saveGardenPlants(nextPlants);
    setGardenPlants(nextPlants);
  };

  const handleToggleDailyTask = (task: DailyTask) => {
    if (task.completedToday) return;

    if (task.type === "water") {
      handleMarkWatered(task.plantId);
      return;
    }
    if (task.type === "fertilize") {
      handleMarkFertilized(task.plantId);
      return;
    }

    const todayKey = toLocalDateKey();
    const existing = progress.completedRechecksByDay[todayKey] ?? [];
    if (existing.includes(task.plantId)) return;

    const nextProgress: UserProgress = {
      ...progress,
      activityDates: Array.from(new Set([...progress.activityDates, todayKey])),
      completedRechecksByDay: {
        ...progress.completedRechecksByDay,
        [todayKey]: [...existing, task.plantId],
      },
    };
    applyProgressAndCheckAchievements(nextProgress, gardenPlants);
  };

  const handleRenamePlant = (plantId: string, newNickname: string) => {
    const nextPlants = gardenPlants.map((p) =>
      p.id === plantId ? { ...p, nickname: newNickname } : p
    );
    saveGardenPlants(nextPlants);
    setGardenPlants(nextPlants);
  };

  const handleDeletePlant = (plantId: string) => {
    const nextPlants = gardenPlants.filter((p) => p.id !== plantId);
    saveGardenPlants(nextPlants);
    setGardenPlants(nextPlants);
    if (savedPlantId === plantId) {
      setSavedPlantId(undefined);
    }
    navigate({ type: "tab", tab: "kebunku" });
  };

  const handleToggleThemeQuick = () => {
    const nextTheme = resolvedDark ? "light" : "dark";
    const saved = saveSettings({ ...settings, theme: nextTheme });
    setSettings(saved);
  };

  const handleChangeLanguage = (nextLang: AppLanguage) => {
    const saved = saveSettings({ ...settings, language: nextLang });
    setSettings(saved);
  };

  const handleUpdateSettings = (next: typeof settings) => {
    const saved = saveSettings(next);
    setSettings(saved);
  };

  const handleRestoreBackup = (bundle: BackupBundle) => {
    saveGardenPlants(bundle.garden);
    setGardenPlants(bundle.garden);
    saveHistoryList(bundle.history);
    setHistory(bundle.history);
    const nextWishlist = bundle.wishlist ?? [];
    saveWishlistPlants(nextWishlist);
    setWishlist(nextWishlist);
    const savedSet = saveSettings(bundle.settings);
    setSettings(savedSet);
    applyProgressAndCheckAchievements(bundle.progress, bundle.garden);
  };

  const handleDeleteAllData = () => {
    clearAllAppStorage();
    setGardenPlants([]);
    setHistory([]);
    setWishlist([]);
    setWeather(null);
    setWeatherError("");
    setShowCityInput(false);
    setPwaDismissed(false);
    const resetSettings = saveSettings({
      language: settings.language,
      theme: settings.theme,
      speechSpeed: "normal",
      reminderTime: "07:00",
    });
    setSettings(resetSettings);
    setProgress({
      totalScans: 0,
      wateringCount: 0,
      hasImprovedPlant: false,
      activityDates: [],
      completedRechecksByDay: {},
      unlockedAchievements: [],
    });
    setSavedPlantId(undefined);
  };

  const handleSaveToWishlist = (rec: PlantRecommendation) => {
    const exists = wishlist.some(
      (item) => item.name.trim().toLowerCase() === rec.name.trim().toLowerCase()
    );
    if (exists) return;

    const newItem: WishlistPlant = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: rec.name,
      latinName: rec.latinName,
      reason: rec.reason,
      difficulty: rec.difficulty,
      careSummary: rec.careSummary,
      savedAt: Date.now(),
    };
    const nextWishlist = [newItem, ...wishlist];
    saveWishlistPlants(nextWishlist);
    setWishlist(nextWishlist);
  };

  const handleRemoveWishlist = (id: string) => {
    const nextWishlist = wishlist.filter((item) => item.id !== id);
    saveWishlistPlants(nextWishlist);
    setWishlist(nextWishlist);
  };

  const handleRequestLocationWeather = () => {
    setWeatherError("");
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setWeatherError(dict.weather.geoUnsupported);
      setShowCityInput(true);
      return;
    }

    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchWeatherByCoords(
          pos.coords.latitude,
          pos.coords.longitude,
          dict.weather.myLocationName
        )
          .then((fresh) => {
            setWeather(fresh);
            setShowCityInput(false);
            setWeatherError("");
          })
          .catch(() => {
            setWeatherError(dict.weather.fetchError);
            setShowCityInput(true);
          })
          .finally(() => {
            setWeatherLoading(false);
          });
      },
      () => {
        setWeatherLoading(false);
        setWeatherError(dict.weather.geoDenied);
        setShowCityInput(true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  const handleSearchCityWeather = async (cityName: string) => {
    const trimmed = cityName.trim();
    if (!trimmed) return;
    setWeatherError("");
    setWeatherLoading(true);
    try {
      const fresh = await fetchWeatherByCity(trimmed);
      setWeather(fresh);
      setShowCityInput(false);
    } catch (err) {
      setWeatherError(
        err instanceof Error && err.message ? err.message : dict.weather.fetchError
      );
      setShowCityInput(true);
    } finally {
      setWeatherLoading(false);
    }
  };

  const rainPredicted = isRainPredicted(weather);

  const dailyTasks = useMemo(
    () => generateDailyTasks(gardenPlants, progress, Date.now(), rainPredicted, lang),
    [gardenPlants, lang, progress, rainPredicted]
  );

  const streak = useMemo(
    () => calculateStreak(progress.activityDates),
    [progress.activityDates]
  );

  const activeTab: AppTab =
    viewMode.type === "tab"
      ? viewMode.tab
      : viewMode.type === "plant_detail"
      ? "kebunku"
      : viewMode.type === "learn_detail"
      ? "pelajari"
      : "beranda";

  const showBottomNav =
    viewMode.type === "tab" ||
    viewMode.type === "plant_detail" ||
    viewMode.type === "learn_detail";

  const activeTargetPlant = useMemo(() => {
    const targetId = desktopScanOpen
      ? desktopScanTargetId
      : viewMode.type === "scan_guide" ||
        viewMode.type === "scan_review" ||
        viewMode.type === "analyzing" ||
        viewMode.type === "error"
      ? viewMode.targetPlantId
      : undefined;
    if (!targetId) return undefined;
    return gardenPlants.find((p) => p.id === targetId);
  }, [desktopScanOpen, desktopScanTargetId, gardenPlants, viewMode]);

  const activeDetailPlant =
    viewMode.type === "plant_detail"
      ? gardenPlants.find((p) => p.id === viewMode.plantId)
      : undefined;

  const activeLearnProblem =
    viewMode.type === "learn_detail"
      ? localizedProblems.find((p) => p.id === viewMode.problemId)
      : undefined;

  const unlockedBadgeDef = achievementToast
    ? ACHIEVEMENTS.find((a) => a.id === achievementToast)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F3F7F4] text-slate-900 transition-colors duration-200 dark:bg-[#0f1412] dark:text-[#e8efe9]">
      {/* Fixed 240px Left Sidebar on Desktop >= 1024px */}
      <DesktopSidebar
        lang={lang}
        theme={settings.theme}
        resolvedDark={resolvedDark}
        activeTab={activeTab}
        streak={streak}
        onSelectTab={(tab) => {
          setDesktopScanOpen(false);
          navigate({ type: "tab", tab });
        }}
        onStartScan={() => handleStartScan()}
        onToggleTheme={handleToggleThemeQuick}
        onChangeLanguage={handleChangeLanguage}
      />

      <div className="lg:pl-60">
        <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col md:max-w-[720px] lg:max-w-[1200px]">
          {/* Mobile / Tablet Top Header (hidden on Desktop >= 1024px) */}
          <header
            data-print-hide="true"
            className="flex items-center justify-between gap-2 border-b border-emerald-950/5 bg-white/85 px-4 py-2.5 backdrop-blur-sm lg:hidden dark:border-white/10 dark:bg-[#141b18]/90"
          >
            <button
              type="button"
              onClick={() => navigate({ type: "tab", tab: "beranda" })}
              aria-label={dict.brandName}
              className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-2xl pr-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="truncate text-base font-extrabold tracking-tight text-emerald-950 sm:text-lg dark:text-[#e8efe9]">
                {dict.brandName}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleThemeQuick}
                aria-label={dict.settings.themeLabel}
                data-testid="mobile-theme-toggle"
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300"
              >
                {resolvedDark ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <div
                className="flex items-center rounded-2xl border border-emerald-200 bg-emerald-50/70 p-0.5 dark:border-emerald-800/70 dark:bg-emerald-950/40"
                role="group"
                aria-label={dict.settings.languageLabel}
                data-testid="mobile-language-switcher"
              >
                {dict.settings.languageOptions.map((opt) => {
                  const active = lang === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChangeLanguage(opt.value)}
                      aria-label={opt.label}
                      aria-pressed={active}
                      className={`min-h-[36px] min-w-[34px] rounded-xl px-1.5 text-xs font-extrabold transition-colors ${
                        active
                          ? "bg-emerald-600 text-white"
                          : "text-emerald-900 dark:text-emerald-200"
                      }`}
                    >
                      {opt.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          {/* Achievement Unlock Toast */}
          <AnimatePresence>
            {unlockedBadgeDef && (
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                role="status"
                data-testid="achievement-toast"
                data-print-hide="true"
                className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-emerald-700 px-4 py-3 text-white shadow-lg lg:fixed lg:bottom-6 lg:right-6 lg:z-50 lg:mx-0 lg:mt-0 lg:w-80"
              >
                <span className="text-2xl shrink-0" aria-hidden="true">
                  {unlockedBadgeDef.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-100">
                    {dict.settings.newAchievementToast}
                  </p>
                  <p className="truncate text-base font-bold">
                    {dict.settings.achievements[unlockedBadgeDef.id].title}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Screen Container */}
          <main
            className={`flex-1 px-4 pt-4 lg:px-8 lg:pt-8 ${
              showBottomNav
                ? "pb-28 lg:pb-10"
                : viewMode.type === "result"
                ? "pb-6 lg:pb-10"
                : "pb-8"
            }`}
          >
            <AnimatePresence mode="wait">
              {viewMode.type === "tab" && viewMode.tab === "beranda" && (
                <motion.div
                  key="tab-beranda"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <HomeTab
                    lang={lang}
                    gardenPlants={gardenPlants}
                    dailyTasks={dailyTasks}
                    progress={progress}
                    history={history}
                    weather={weather}
                    weatherLoading={weatherLoading}
                    weatherError={weatherError}
                    showCityInput={showCityInput}
                    showPwaBanner={!pwaDismissed}
                    pwaCanInstall={pwa.canInstall}
                    pwaIsIOS={pwa.isIOS}
                    onInstallPwa={() => void pwa.promptInstall()}
                    onDismissPwaBanner={() => {
                      savePwaBannerDismissed();
                      setPwaDismissed(true);
                    }}
                    onRequestLocationWeather={handleRequestLocationWeather}
                    onSearchCityWeather={(city) =>
                      void handleSearchCityWeather(city)
                    }
                    onOpenCityInput={() => {
                      setWeatherError("");
                      setShowCityInput(true);
                    }}
                    onToggleTask={handleToggleDailyTask}
                    onStartScan={(plantId) => handleStartScan(plantId)}
                    onSelectHistory={handleSelectHistory}
                    onRecheckHistory={handleRecheckHistory}
                    onClearHistory={() => {
                      clearHistoryStorage();
                      setHistory([]);
                    }}
                    onOpenPlantDetail={(plantId) =>
                      navigate({ type: "plant_detail", plantId })
                    }
                  />
                </motion.div>
              )}

              {viewMode.type === "tab" && viewMode.tab === "kebunku" && (
                <motion.div
                  key="tab-kebunku"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <GardenTab
                    lang={lang}
                    plants={gardenPlants}
                    wishlist={wishlist}
                    onOpenPlant={(plantId) =>
                      navigate({ type: "plant_detail", plantId })
                    }
                    onStartScan={() => handleStartScan()}
                    onRemoveWishlist={handleRemoveWishlist}
                  />
                </motion.div>
              )}

              {viewMode.type === "plant_detail" && activeDetailPlant && (
                <motion.div
                  key={`detail-${activeDetailPlant.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  {/* Mobile / Tablet full view */}
                  <div className="lg:hidden">
                    <PlantDetailScreen
                      lang={lang}
                      plant={activeDetailPlant}
                      onBack={() => navigate({ type: "tab", tab: "kebunku" })}
                      onRename={handleRenamePlant}
                      onMarkWatered={handleMarkWatered}
                      onMarkFertilized={handleMarkFertilized}
                      onAddNote={handleAddPlantNote}
                      onRecheckPlant={(id) => handleStartScan(id)}
                      onDeletePlant={handleDeletePlant}
                    />
                  </div>

                  {/* Desktop Split View (left plant list, right detail) */}
                  <div
                    className="hidden lg:grid lg:grid-cols-12 lg:gap-7 items-start print-single-column"
                    data-testid="kebunku-split-view"
                  >
                    <div
                      className="lg:col-span-5 lg:sticky lg:top-6"
                      data-print-hide="true"
                    >
                      <GardenTab
                        lang={lang}
                        plants={gardenPlants}
                        wishlist={wishlist}
                        selectedPlantId={activeDetailPlant.id}
                        compactList
                        onOpenPlant={(plantId) =>
                          navigate({ type: "plant_detail", plantId })
                        }
                        onStartScan={() => handleStartScan()}
                        onRemoveWishlist={handleRemoveWishlist}
                      />
                    </div>

                    <div className="lg:col-span-7">
                      <PlantDetailScreen
                        lang={lang}
                        plant={activeDetailPlant}
                        isSplitView
                        onBack={() => navigate({ type: "tab", tab: "kebunku" })}
                        onRename={handleRenamePlant}
                        onMarkWatered={handleMarkWatered}
                        onMarkFertilized={handleMarkFertilized}
                        onAddNote={handleAddPlantNote}
                        onRecheckPlant={(id) => handleStartScan(id)}
                        onDeletePlant={handleDeletePlant}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {viewMode.type === "tab" && viewMode.tab === "pelajari" && (
                <motion.div
                  key="tab-pelajari"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <LearnTab
                    lang={lang}
                    wishlist={wishlist}
                    chatInputRef={learnChatInputRef}
                    onOpenProblem={(problemId) =>
                      navigate({ type: "learn_detail", problemId })
                    }
                    onSaveToWishlist={handleSaveToWishlist}
                  />
                </motion.div>
              )}

              {viewMode.type === "learn_detail" && activeLearnProblem && (
                <motion.div
                  key={`learn-detail-${activeLearnProblem.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <LearnDetailScreen
                    lang={lang}
                    problem={activeLearnProblem}
                    onBack={() => navigate({ type: "tab", tab: "pelajari" })}
                    onStartScan={() => handleStartScan()}
                  />
                </motion.div>
              )}

              {viewMode.type === "tab" && viewMode.tab === "lainnya" && (
                <motion.div
                  key="tab-lainnya"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <SettingsTab
                    settings={settings}
                    progress={progress}
                    gardenPlants={gardenPlants}
                    history={history}
                    wishlist={wishlist}
                    onUpdateSettings={handleUpdateSettings}
                    onRestoreBackup={handleRestoreBackup}
                    onDeleteAllData={handleDeleteAllData}
                  />
                </motion.div>
              )}

              {viewMode.type === "scan_guide" && (
                <motion.div
                  key="scan-guide"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <ScanGuideScreen
                    lang={lang}
                    targetPlantNickname={activeTargetPlant?.nickname}
                    onSelectPhoto={(file) =>
                      void handleSelectPhotoForReview(file, viewMode.targetPlantId)
                    }
                    onCancel={() =>
                      viewMode.targetPlantId
                        ? navigate({
                            type: "plant_detail",
                            plantId: viewMode.targetPlantId,
                          })
                        : navigate({ type: "tab", tab: "beranda" })
                    }
                  />
                </motion.div>
              )}

              {viewMode.type === "scan_review" && pendingImage && (
                <motion.div
                  key="scan-review"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <ScanReviewScreen
                    lang={lang}
                    previewUrl={pendingImage.previewDataUrl}
                    isDark={pendingImage.isDark}
                    complaint={complaint}
                    targetPlantNickname={activeTargetPlant?.nickname}
                    onComplaintChange={setComplaint}
                    onStartAnalyze={handleStartAnalyze}
                    onChangePhoto={() =>
                      navigate({
                        type: "scan_guide",
                        targetPlantId: viewMode.targetPlantId,
                      })
                    }
                  />
                </motion.div>
              )}

              {viewMode.type === "analyzing" && (
                <motion.div
                  key="analyzing"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <AnalyzingScreen
                    lang={lang}
                    imageUrl={activeImageUrl}
                    isRetrying={isRetrying}
                  />
                </motion.div>
              )}

              {viewMode.type === "result" && activeDiagnosis && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <ResultScreen
                    lang={lang}
                    diagnosis={activeDiagnosis}
                    imageUrl={activeImageUrl}
                    createdAt={activeCreatedAt}
                    previousCheck={activePreviousCheck}
                    checkedSteps={checkedSteps}
                    reminderTime={settings.reminderTime}
                    savedPlantId={savedPlantId}
                    isSpeaking={isSpeaking}
                    speakingSection={speakingSection}
                    speechNotice={speechNotice}
                    onToggleSpeech={handleToggleSpeech}
                    onToggleStep={handleToggleStep}
                    onRetakePhoto={(file) => void handleRetakeFromResult(file)}
                    onCorrectPlantName={handleCorrectPlantName}
                    onRecheckThisPlant={handleRecheckFromResult}
                    onBackHome={() => navigate({ type: "tab", tab: "beranda" })}
                    onOpenSaveSheet={() => setShowSaveSheet(true)}
                    onOpenGardenPlant={(id) =>
                      navigate({ type: "plant_detail", plantId: id })
                    }
                    onDownloadReminder={handleDownloadReminder}
                    reminderSaved={reminderSaved}
                    onShareText={() => void handleShareText()}
                    shareFeedback={shareFeedback}
                  />
                </motion.div>
              )}

              {viewMode.type === "error" && errorState && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <ErrorScreen
                    lang={lang}
                    error={errorState}
                    onRetry={handleRetry}
                    onBackHome={() => navigate({ type: "tab", tab: "beranda" })}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Bottom Navigation (Mobile & Tablet only, hidden on Desktop & Scan/Result/Error) */}
      {showBottomNav && (
        <BottomNav
          lang={lang}
          activeTab={activeTab}
          onSelectTab={(tab) => navigate({ type: "tab", tab })}
          onStartScan={() => handleStartScan()}
        />
      )}

      {/* Sticky Result Action Bar (Mobile & Tablet only) */}
      {viewMode.type === "result" && activeDiagnosis && (
        <ResultStickyBar
          lang={lang}
          diagnosis={activeDiagnosis}
          savedPlantId={savedPlantId}
          isSpeaking={isSpeaking}
          shareFeedback={shareFeedback}
          reminderSaved={reminderSaved}
          onToggleSpeech={handleToggleSpeech}
          onDownloadReminder={handleDownloadReminder}
          onShareText={() => void handleShareText()}
          onOpenSaveSheet={() => setShowSaveSheet(true)}
          onOpenGardenPlant={(id) =>
            navigate({ type: "plant_detail", plantId: id })
          }
          onBackHome={() => navigate({ type: "tab", tab: "beranda" })}
        />
      )}

      {/* Desktop Scan Modal (960px) */}
      <DesktopScanModal
        isOpen={desktopScanOpen}
        lang={lang}
        targetPlantNickname={activeTargetPlant?.nickname}
        pendingImage={pendingImage}
        complaint={complaint}
        onComplaintChange={setComplaint}
        onSelectPhoto={(file) =>
          void handleSelectPhotoForReview(file, desktopScanTargetId, true)
        }
        onClearPhoto={() => {
          pendingImageRef.current = null;
          setPendingImage(null);
        }}
        onStartAnalyze={handleStartAnalyze}
        onClose={() => {
          setDesktopScanOpen(false);
          pendingImageRef.current = null;
          setPendingImage(null);
        }}
      />

      {/* Save to Kebunku Bottom Sheet / Modal */}
      {showSaveSheet && activeDiagnosis && (
        <SaveToGardenSheet
          lang={lang}
          defaultNickname={activeDiagnosis.plantName}
          isSaving={isSavingGarden}
          onSave={(nickname, location) =>
            void handleSaveToGarden(nickname, location)
          }
          onClose={() => setShowSaveSheet(false)}
        />
      )}
    </div>
  );
}
