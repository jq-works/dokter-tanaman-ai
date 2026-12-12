import React, { useEffect, useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Send,
  ArrowLeft,
} from "lucide-react";
import { askPlantDoctor } from "../services/plantApi";
import type { ChatMessage, PlantDiagnosis, PlantStatus } from "../types/plant";
import {
  buildShareText,
  buildSpeechText,
  generateIcsContent,
  getStatusLabel,
} from "../utils/plantLogic";

interface ResultScreenProps {
  diagnosis: PlantDiagnosis;
  imageUrl: string;
  checkedSteps: boolean[];
  onToggleStep: (index: number) => void;
  onRetakePhoto: (file: File) => void;
  onBackHome: () => void;
}

const QUICK_QUESTIONS = [
  "Kalau bahannya tidak ada?",
  "Berapa lama sembuhnya?",
  "Perlu dipindah pot?",
];

function getStatusCardTheme(status: PlantStatus) {
  switch (status) {
    case "sehat":
      return {
        container: "bg-emerald-600 text-white shadow-emerald-600/20",
        subtext: "text-emerald-50",
        badge: "bg-white/20 text-white",
        Icon: CheckCircle2,
      };
    case "perhatian":
      return {
        container: "bg-amber-400 text-slate-950 shadow-amber-400/25",
        subtext: "text-slate-900/85",
        badge: "bg-slate-950/10 text-slate-950",
        Icon: AlertTriangle,
      };
    case "darurat":
      return {
        container: "bg-rose-600 text-white shadow-rose-600/20",
        subtext: "text-rose-50",
        badge: "bg-white/20 text-white",
        Icon: AlertOctagon,
      };
  }
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  diagnosis,
  imageUrl,
  checkedSteps,
  onToggleStep,
  onRetakePhoto,
  onBackHome,
}) => {
  const retakeInputRef = useRef<HTMLInputElement>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");
  const [reminderSaved, setReminderSaved] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [questionInput, setQuestionInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [chatError, setChatError] = useState("");

  // Stop speech synthesis cleanly if user navigates away or closes screen
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [diagnosis]);

  const handleRetakeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRetakePhoto(file);
    }
    e.target.value = "";
  };

  // Special case: not a plant
  if (!diagnosis.isPlant) {
    return (
      <div className="space-y-5 py-4" data-testid="not-plant-screen">
        {imageUrl && (
          <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-sm">
            <img
              src={imageUrl}
              alt="Foto yang diunggah"
              referrerPolicy="no-referrer"
              className="h-56 w-full object-cover"
            />
          </div>
        )}

        <div className="rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-200 space-y-5">
          <p className="text-xl font-bold leading-relaxed text-slate-900">
            Sepertinya ini bukan tanaman 🌱 Coba foto daun atau batangnya dari dekat.
          </p>

          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-transform hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <span>Coba Lagi</span>
          </button>
        </div>
      </div>
    );
  }

  const theme = getStatusCardTheme(diagnosis.status);
  const StatusIcon = theme.Icon;
  const statusLabel = getStatusLabel(diagnosis.status);

  const handleDownloadReminder = () => {
    const ics = generateIcsContent(diagnosis.plantName, diagnosis.recheckDays);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = (diagnosis.plantName || "tanaman")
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

  const handleToggleSpeech = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechNotice("Maaf, fitur suara belum didukung di browser ini.");
      return;
    }

    const synth = window.speechSynthesis;
    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    setSpeechNotice("");
    synth.cancel();

    const text = buildSpeechText(diagnosis);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.95;

    const voices = synth.getVoices();
    const indonesianVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith("id")
    );
    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    synth.speak(utterance);
  };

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
        diagnosis,
        question: trimmed,
        history: chatMessages,
      });
      setChatMessages([...nextHistory, { role: "doctor", text: answer }]);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Ada gangguan, coba lagi ya.";
      setChatError(message);
    } finally {
      setIsAsking(false);
    }
  };

  const handleShare = async () => {
    const text = buildShareText(diagnosis);
    setShareFeedback("");

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: `Dokter Tanaman: ${diagnosis.plantName}`,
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
      setShareFeedback("Ringkasan disalin! Siap ditempel ke WhatsApp.");
      window.setTimeout(() => setShareFeedback(""), 3500);
    } catch {
      setShareFeedback("Tidak dapat menyalin teks di browser ini.");
    }
  };

  return (
    <div className="space-y-5 pb-4" data-testid="result-screen">
      {/* Hidden input for "Foto Ulang" */}
      <input
        ref={retakeInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleRetakeFileChange}
        tabIndex={-1}
        aria-hidden="true"
        data-testid="retake-file-input"
        className="hidden"
      />

      {/* Top Back Button */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-base font-semibold text-emerald-800 transition-colors hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Beranda</span>
        </button>
      </div>

      {/* Special Case: photoTip yellow banner */}
      {diagnosis.photoTip && (
        <div
          className="rounded-3xl border border-amber-300 bg-amber-50 p-5 shadow-sm space-y-3"
          data-testid="photo-tip-banner"
        >
          <p className="text-base font-semibold text-amber-950">
            📸 Untuk hasil lebih akurat: {diagnosis.photoTip}
          </p>
          <button
            type="button"
            onClick={() => retakeInputRef.current?.click()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 text-base font-bold text-slate-950 transition-colors hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200"
          >
            <Camera className="h-5 w-5" aria-hidden="true" />
            <span>Foto Ulang</span>
          </button>
        </div>
      )}

      {/* 1. Big Colored Status Card */}
      <section
        className={`rounded-3xl p-6 shadow-lg ${theme.container}`}
        data-testid="status-card"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div
              className={`inline-flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-base font-bold ${theme.badge}`}
            >
              <StatusIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{statusLabel}</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight">
              {diagnosis.plantName || "Tanaman"}
            </h1>

            {diagnosis.latinName && (
              <p className={`font-latin mt-1 text-base italic ${theme.subtext}`}>
                {diagnosis.latinName}
              </p>
            )}
          </div>

          {imageUrl && (
            <img
              src={imageUrl}
              alt={diagnosis.plantName}
              referrerPolicy="no-referrer"
              className="h-24 w-24 shrink-0 rounded-2xl border-2 border-white/30 object-cover shadow-sm"
            />
          )}
        </div>

        {diagnosis.problem && (
          <div className="mt-4 rounded-2xl bg-black/10 px-4 py-3">
            <p className="text-lg font-bold leading-snug">{diagnosis.problem}</p>
          </div>
        )}

        {diagnosis.confidence < 50 && (
          <p className={`mt-3 text-base font-medium ${theme.subtext}`}>
            Hasil kurang yakin, coba foto lebih dekat
          </p>
        )}
      </section>

      {/* 2. "Masalahnya apa?" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-2">
        <h2 className="text-xl font-bold text-slate-900">Masalahnya apa?</h2>
        <p className="text-base leading-relaxed text-slate-700">
          {diagnosis.explanation}
        </p>
      </section>

      {/* 3. "Lakukan Hari Ini ✅" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Lakukan Hari Ini ✅</h2>
        <ul className="space-y-3" data-testid="today-steps-list">
          {diagnosis.todaySteps.map((step, index) => {
            const isChecked = Boolean(checkedSteps[index]);
            return (
              <li key={index}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => onToggleStep(index)}
                  className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 ${
                    isChecked
                      ? "border-emerald-200 bg-emerald-50/70"
                      : "border-slate-200 bg-slate-50/50 hover:bg-emerald-50/40"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-base font-bold transition-colors ${
                      isChecked
                        ? "bg-emerald-600 text-white"
                        : "border-2 border-emerald-500 bg-white text-emerald-800"
                    }`}
                    aria-hidden="true"
                  >
                    {isChecked ? <Check className="h-4 w-4 stroke-[3]" /> : index + 1}
                  </span>
                  <span
                    className={`text-base leading-relaxed transition-colors ${
                      isChecked
                        ? "line-through text-slate-400"
                        : "font-medium text-slate-800"
                    }`}
                  >
                    {step}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 4. "Bahan yang dibutuhkan" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Bahan yang dibutuhkan</h2>
        {diagnosis.materials.length > 0 ? (
          <div className="flex flex-wrap gap-2.5" data-testid="materials-chips">
            {diagnosis.materials.map((material, idx) => (
              <span
                key={idx}
                className="inline-flex items-center rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-base font-medium text-emerald-950"
              >
                {material}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-base text-slate-600">Tidak perlu bahan tambahan khusus.</p>
        )}
      </section>

      {/* 5. Contagious red banner */}
      {diagnosis.contagious && (
        <div
          role="alert"
          data-testid="contagious-banner"
          className="rounded-3xl border border-rose-200 bg-rose-50 p-5 text-base font-bold text-rose-900 shadow-sm"
        >
          ⚠️ Bisa menular, jauhkan dari tanaman lain
        </div>
      )}

      {/* 6. "Cek lagi dalam X hari" + "🔔 Ingatkan Saya" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-emerald-200/70 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Cek lagi dalam {diagnosis.recheckDays} hari
          </h2>
          <p className="mt-1 text-base text-slate-600">
            Simpan pengingat di kalender HP pukul 07:00 pagi.
          </p>
          {reminderSaved && (
            <p className="mt-2 text-base font-semibold text-emerald-700" role="status">
              Pengingat kalender berhasil diunduh!
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleDownloadReminder}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <span className="whitespace-nowrap">🔔 Ingatkan Saya</span>
        </button>
      </section>

      {/* 7. "Supaya tidak terulang" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Supaya tidak terulang</h2>
        <ul className="space-y-3">
          {diagnosis.prevention.slice(0, 2).map((tip, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-base leading-relaxed text-slate-800"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800">
                {idx + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 8. "🔊 Bacakan" */}
      <section className="space-y-2">
        <button
          type="button"
          onClick={handleToggleSpeech}
          className={`flex min-h-[58px] w-full items-center justify-center gap-2 rounded-3xl px-6 py-4 text-lg font-bold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-4 ${
            isSpeaking
              ? "bg-slate-900 text-white hover:bg-slate-800 focus-visible:ring-slate-300"
              : "border-2 border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50 focus-visible:ring-emerald-200"
          }`}
        >
          <span className="whitespace-nowrap">
            {isSpeaking ? "⏹️ Berhenti" : "🔊 Bacakan"}
          </span>
        </button>
        {speechNotice && (
          <p className="text-center text-base text-slate-600" role="status">
            {speechNotice}
          </p>
        )}
      </section>

      {/* 9. "💬 Tanya Dokter Tanaman" */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 space-y-4">
        <h2 className="text-xl font-bold text-slate-900">💬 Tanya Dokter Tanaman</h2>

        {/* 3 Quick Question Chips */}
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAsking}
              onClick={() => handleSendQuestion(q)}
              className="min-h-[44px] rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-base font-medium text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat History */}
        {chatMessages.length > 0 && (
          <div className="space-y-3 pt-1" data-testid="chat-messages">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`rounded-2xl px-4 py-3 text-base leading-relaxed ${
                  msg.role === "user"
                    ? "ml-6 bg-emerald-600 text-white"
                    : "mr-4 bg-slate-100 text-slate-900"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>
        )}

        {isAsking && (
          <p className="text-base font-medium text-emerald-700" aria-live="polite">
            Dokter sedang menulis jawaban...
          </p>
        )}

        {chatError && (
          <p className="text-base font-medium text-rose-700" role="alert">
            {chatError}
          </p>
        )}

        {/* Custom Question Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuestion(questionInput);
          }}
          className="flex gap-2.5 pt-1"
        >
          <label htmlFor="follow-up-question" className="sr-only">
            Tulis pertanyaan lanjutan
          </label>
          <input
            id="follow-up-question"
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            maxLength={250}
            placeholder="Tulis pertanyaan lain..."
            className="min-h-[50px] flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
          />
          <button
            type="submit"
            disabled={isAsking || !questionInput.trim()}
            aria-label="Kirim pertanyaan"
            className="inline-flex min-h-[50px] min-w-[54px] shrink-0 items-center justify-center rounded-2xl bg-emerald-600 px-4 text-white transition-colors hover:bg-emerald-700 disabled:bg-slate-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* 10. "📤 Bagikan" & "🌱 Periksa Tanaman Lain" */}
      <section className="space-y-3 pt-1">
        {shareFeedback && (
          <p
            role="status"
            className="rounded-2xl bg-emerald-50 px-4 py-3 text-center text-base font-semibold text-emerald-800"
          >
            {shareFeedback}
          </p>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleShare}
            className="flex min-h-[54px] w-full items-center justify-center rounded-3xl border-2 border-slate-200 bg-white px-6 py-3.5 text-lg font-bold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
          >
            <span className="whitespace-nowrap">📤 Bagikan</span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[58px] w-full items-center justify-center rounded-3xl bg-emerald-600 px-6 py-4 text-lg font-bold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <span className="whitespace-nowrap">🌱 Periksa Tanaman Lain</span>
          </button>
        </div>
      </section>
    </div>
  );
};
