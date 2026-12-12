import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AnalyzingScreen } from "./components/AnalyzingScreen";
import { ErrorScreen } from "./components/ErrorScreen";
import { HomeScreen } from "./components/HomeScreen";
import { ResultScreen } from "./components/ResultScreen";
import { diagnosePlantPhoto, PlantApiError } from "./services/plantApi";
import type {
  AppErrorState,
  AppScreen,
  HistoryItem,
  PlantDiagnosis,
} from "./types/plant";
import {
  addHistoryRecord,
  clearHistoryStorage,
  loadHistory,
  updateHistoryCheckedSteps,
} from "./utils/historyStorage";
import { preparePlantImage, type PreparedImage } from "./utils/imageUtils";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("home");
  const [complaint, setComplaint] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());

  const [pendingImage, setPendingImage] = useState<PreparedImage | null>(null);
  const [activeImageUrl, setActiveImageUrl] = useState("");
  const [activeDiagnosis, setActiveDiagnosis] = useState<PlantDiagnosis | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([]);
  const [errorState, setErrorState] = useState<AppErrorState | null>(null);

  // Keep history synced if localStorage was modified externally
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const runAnalysis = useCallback(
    async (prepared: PreparedImage, complaintText: string) => {
      setActiveImageUrl(prepared.previewDataUrl);
      setErrorState(null);
      setScreen("analyzing");

      try {
        const diagnosis = await diagnosePlantPhoto({
          imageBase64: prepared.base64,
          mimeType: prepared.mimeType,
          complaint: complaintText.trim() || undefined,
        });

        setActiveDiagnosis(diagnosis);
        const initialChecks = diagnosis.todaySteps.map(() => false);
        setCheckedSteps(initialChecks);

        if (diagnosis.isPlant) {
          const newRecord: HistoryItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            createdAt: Date.now(),
            thumbnail: prepared.thumbnailDataUrl,
            complaint: complaintText.trim() || undefined,
            diagnosis,
            checkedSteps: initialChecks,
          };
          const updated = addHistoryRecord(newRecord);
          setHistory(updated);
          setActiveHistoryId(newRecord.id);
        } else {
          setActiveHistoryId(null);
        }

        setScreen("result");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        if (err instanceof PlantApiError) {
          setErrorState({ kind: err.kind, message: err.message });
        } else {
          setErrorState({
            kind: "generic",
            message: "Ada gangguan, coba lagi ya.",
          });
        }
        setScreen("error");
      }
    },
    []
  );

  const handleSelectPhoto = async (file: File) => {
    try {
      const prepared = await preparePlantImage(file);
      setPendingImage(prepared);
      await runAnalysis(prepared, complaint);
    } catch {
      setErrorState({
        kind: "generic",
        message: "Foto tidak bisa dibaca, coba pilih foto lain ya.",
      });
      setScreen("error");
    }
  };

  const handleRetry = () => {
    if (pendingImage) {
      void runAnalysis(pendingImage, complaint);
    } else {
      setScreen("home");
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setActiveDiagnosis(item.diagnosis);
    setActiveImageUrl(item.thumbnail);
    setActiveHistoryId(item.id);
    setCheckedSteps(
      item.checkedSteps && item.checkedSteps.length === item.diagnosis.todaySteps.length
        ? item.checkedSteps
        : item.diagnosis.todaySteps.map(() => false)
    );
    setScreen("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  const handleClearHistory = () => {
    clearHistoryStorage();
    setHistory([]);
  };

  const handleBackHome = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setComplaint("");
    setErrorState(null);
    setScreen("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F3F7F4] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-white/70 px-4 py-5 shadow-none sm:bg-transparent sm:px-5 sm:py-8">
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {screen === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <HomeScreen
                  complaint={complaint}
                  onComplaintChange={setComplaint}
                  onSelectPhoto={handleSelectPhoto}
                  history={history}
                  onSelectHistory={handleSelectHistory}
                  onClearHistory={handleClearHistory}
                />
              </motion.div>
            )}

            {screen === "analyzing" && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <AnalyzingScreen imageUrl={activeImageUrl} />
              </motion.div>
            )}

            {screen === "result" && activeDiagnosis && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ResultScreen
                  diagnosis={activeDiagnosis}
                  imageUrl={activeImageUrl}
                  checkedSteps={checkedSteps}
                  onToggleStep={handleToggleStep}
                  onRetakePhoto={handleSelectPhoto}
                  onBackHome={handleBackHome}
                />
              </motion.div>
            )}

            {screen === "error" && errorState && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ErrorScreen
                  error={errorState}
                  onRetry={handleRetry}
                  onBackHome={handleBackHome}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-8 border-t border-emerald-950/10 pt-5 pb-3 text-center">
          <p className="text-sm leading-relaxed text-slate-500">
            Saran AI bukan pengganti ahli pertanian. Dibuat dengan Google AI Studio &amp; Gemini.
          </p>
        </footer>
      </div>
    </div>
  );
}
