import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Camera, Eye, Focus, Leaf, Sparkles, Sun, Upload, Video, X } from "lucide-react";
import { getTranslations } from "../i18n/translations";
import type { AppLanguage } from "../types/plant";
import type { PreparedImage } from "../utils/imageUtils";

interface DesktopScanModalProps {
  isOpen: boolean;
  lang: AppLanguage;
  targetPlantNickname?: string;
  pendingImage: PreparedImage | null;
  complaint: string;
  onComplaintChange: (val: string) => void;
  onSelectPhoto: (file: File) => void;
  onClearPhoto: () => void;
  onStartAnalyze: () => void;
  onClose: () => void;
}

export const DesktopScanModal: React.FC<DesktopScanModalProps> = ({
  isOpen,
  lang,
  targetPlantNickname,
  pendingImage,
  complaint,
  onComplaintChange,
  onSelectPhoto,
  onClearPhoto,
  onStartAnalyze,
  onClose,
}) => {
  const dict = getTranslations(lang);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hasWebcam, setHasWebcam] = useState(false);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState("");
  const [showExamples, setShowExamples] = useState(false);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopWebcam();
      setShowExamples(false);
      setWebcamError("");
      return;
    }

    let cancelled = false;
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.enumerateDevices) {
      navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          if (!cancelled) {
            setHasWebcam(devices.some((d) => d.kind === "videoinput"));
          }
        })
        .catch(() => {
          if (!cancelled) setHasWebcam(false);
        });
    } else {
      setHasWebcam(false);
    }

    return () => {
      cancelled = true;
      stopWebcam();
    };
  }, [isOpen]);

  // Clipboard image paste support (Ctrl+V / Cmd+V)
  useEffect(() => {
    if (!isOpen || pendingImage) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            onSelectPhoto(file);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [isOpen, onSelectPhoto, pendingImage]);

  useEffect(() => {
    if (!webcamActive || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    void videoRef.current.play().catch(() => {});
  }, [webcamActive]);

  if (!isOpen) return null;

  const handleOpenWebcam = async () => {
    setWebcamError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setWebcamActive(true);
    } catch {
      setWebcamError(dict.scan.webcamError);
      setWebcamActive(false);
    }
  };

  const handleCaptureWebcam = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "webcam-tanaman.jpg", { type: "image/jpeg" });
        stopWebcam();
        onSelectPhoto(file);
      },
      "image/jpeg",
      0.9
    );
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onSelectPhoto(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/60 p-6 backdrop-blur-sm lg:flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby="desktop-scan-modal-title"
      data-testid="desktop-scan-modal"
    >
      <div className="w-full max-w-[960px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl ring-1 ring-emerald-950/10 space-y-5 dark:bg-[#18201c] dark:ring-white/10">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2
              id="desktop-scan-modal-title"
              className="text-2xl font-extrabold text-slate-900 dark:text-[#e8efe9]"
            >
              {pendingImage ? dict.scan.reviewTitle : dict.scan.guideTitle}
            </h2>
            {targetPlantNickname && (
              <p className="mt-1 text-base font-semibold text-emerald-700 dark:text-emerald-300">
                {dict.scan.recheckingPrefix} <strong>{targetPlantNickname}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              stopWebcam();
              onClose();
            }}
            aria-label={dict.scan.back}
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onSelectPhoto(f);
            e.target.value = "";
          }}
          tabIndex={-1}
          aria-hidden="true"
          data-testid="desktop-file-input"
          className="hidden"
        />

        {pendingImage ? (
          /* 50/50 Side-by-Side Tinjau Foto */
          <div className="grid grid-cols-2 gap-6 items-start">
            <div className="space-y-3">
              <div className="overflow-hidden rounded-3xl bg-slate-100 ring-1 ring-slate-200 dark:bg-black/40 dark:ring-white/10">
                <img
                  src={pendingImage.previewDataUrl}
                  alt={dict.scan.reviewTitle}
                  referrerPolicy="no-referrer"
                  className="max-h-[400px] w-full object-cover"
                />
              </div>
              {pendingImage.isDark && (
                <div
                  role="status"
                  data-testid="desktop-dark-warning"
                  className="flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-base font-semibold text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-100"
                >
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <span>{dict.scan.darkWarning}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <label
                  htmlFor="desktop-complaint-input"
                  className="block text-base font-bold text-slate-800 dark:text-slate-200"
                >
                  {dict.scan.complaintPlaceholder}
                </label>
                <textarea
                  id="desktop-complaint-input"
                  rows={4}
                  value={complaint}
                  onChange={(e) => onComplaintChange(e.target.value)}
                  maxLength={200}
                  placeholder={dict.scan.complaintPlaceholder}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100 dark:border-white/15 dark:bg-white/5 dark:text-[#e8efe9] dark:placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onStartAnalyze}
                  aria-label={dict.scan.startAnalyzeBtn}
                  data-testid="desktop-start-analyze"
                  className="flex min-h-[60px] w-full items-center justify-center rounded-3xl bg-emerald-600 px-6 py-4 text-xl font-bold text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
                >
                  {dict.scan.startAnalyzeBtn}
                </button>
                <button
                  type="button"
                  onClick={onClearPhoto}
                  aria-label={dict.scan.changePhotoBtn}
                  className="flex min-h-[52px] w-full items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
                >
                  {dict.scan.changePhotoBtn}
                </button>
              </div>
            </div>
          </div>
        ) : webcamActive ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="max-h-[420px] w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleCaptureWebcam}
                aria-label={dict.scan.webcamCaptureBtn}
                className="inline-flex min-h-[54px] items-center gap-2 rounded-3xl bg-emerald-600 px-7 py-3 text-lg font-bold text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
              >
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span>{dict.scan.webcamCaptureBtn}</span>
              </button>
              <button
                type="button"
                onClick={stopWebcam}
                aria-label={dict.scan.webcamCancelBtn}
                className="inline-flex min-h-[54px] items-center rounded-3xl border border-slate-200 bg-slate-50 px-6 py-3 text-base font-bold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
              >
                {dict.scan.webcamCancelBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6 items-start">
            {/* Dropzone */}
            <div className="col-span-7 space-y-4">
              <div
                onDragEnter={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                aria-label={dict.scan.dropzoneText}
                data-testid="desktop-dropzone"
                className={`flex min-h-[290px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 ${
                  isDragging
                    ? "border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/50"
                    : "border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/80 dark:border-emerald-800 dark:bg-white/5 dark:hover:bg-white/10"
                }`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                  <Upload className="h-8 w-8" aria-hidden="true" />
                </div>
                <p className="mt-4 text-lg font-bold text-slate-900 dark:text-[#e8efe9]">
                  {dict.scan.dropzoneText}
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-400">
                  {dict.scan.dropzoneSubtext}
                </p>
              </div>

              {hasWebcam && (
                <button
                  type="button"
                  onClick={() => void handleOpenWebcam()}
                  aria-label={dict.scan.webcamBtn}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3 text-base font-bold text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <Video className="h-5 w-5" aria-hidden="true" />
                  <span>{dict.scan.webcamBtn}</span>
                </button>
              )}

              {webcamError && (
                <p className="text-sm font-semibold text-rose-700 dark:text-rose-400" role="alert">
                  {webcamError}
                </p>
              )}
            </div>

            {/* 3 Tips & Good Example */}
            <div className="col-span-5 space-y-4">
              <div className="rounded-3xl bg-slate-50 p-5 space-y-3 dark:bg-white/5">
                <p className="text-base font-bold text-slate-900 dark:text-[#e8efe9]">
                  {dict.scan.guideSubtitle}
                </p>
                <ul className="space-y-2.5">
                  <li className="flex items-center gap-3 text-base font-medium text-slate-800 dark:text-slate-100">
                    <Focus className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{dict.scan.tipClose}</span>
                  </li>
                  <li className="flex items-center gap-3 text-base font-medium text-slate-800 dark:text-slate-100">
                    <Sun className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{dict.scan.tipBright}</span>
                  </li>
                  <li className="flex items-center gap-3 text-base font-medium text-slate-800 dark:text-slate-100">
                    <Sparkles className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{dict.scan.tipSingle}</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => setShowExamples((v) => !v)}
                  aria-expanded={showExamples}
                  className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.scan.exampleLink}</span>
                </button>
              </div>

              {showExamples && (
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-3.5 text-sm dark:border-emerald-800 dark:bg-emerald-950/40">
                    <p className="font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                      <Leaf className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      {dict.scan.exampleGoodTitle}
                    </p>
                    <p className="mt-1 text-emerald-900 dark:text-emerald-200">
                      {dict.scan.exampleGoodDesc}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-rose-300 bg-rose-50/70 p-3.5 text-sm dark:border-rose-800/70 dark:bg-rose-950/30">
                    <p className="font-bold text-rose-950 dark:text-rose-200">
                      {dict.scan.exampleBadTitle}
                    </p>
                    <p className="mt-1 text-rose-900 dark:text-rose-300">
                      {dict.scan.exampleBadDesc}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
