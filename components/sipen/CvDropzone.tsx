"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CloudUpload,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  COOLDOWN_DURATION_MS,
  COOLDOWN_HOURS,
  INACTIVE_COOLDOWN,
  type CooldownState,
  getCountdownParts,
} from "@/lib/cooldown";
import {
  ACCEPTED_FILE_INPUT,
  MAX_FILE_SIZE_LABEL,
  formatFileSize,
  getExtensionBadge,
  validateCvFile,
} from "@/lib/cv-validation";
import {
  CvUploadError,
  WHATSAPP_BOT_URL,
  fetchServerCooldown,
  readLocalCooldown,
  saveLocalCooldown,
  uploadCvFile,
} from "@/lib/upload-cv";
import { WhatsAppIcon } from "@/components/sipen/WhatsAppIcon";

type UploadStatus = "idle" | "selected" | "uploading" | "cooldown";

export function CvDropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const [status, setStatus] = useState<UploadStatus>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [cooldown, setCooldown] = useState<CooldownState>(INACTIVE_COOLDOWN);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [justUploaded, setJustUploaded] = useState(false);

  // Sync cooldown state immediately from localStorage, then authoritatively with server cookie/IP store
  useEffect(() => {
    let mounted = true;

    const applyCooldown = (state: CooldownState) => {
      if (!mounted) return;
      if (state.active && state.expiresAt && state.expiresAt > Date.now()) {
        setCooldown(state);
        setRemainingMs(Math.max(0, state.expiresAt - Date.now()));
        setStatus("cooldown");
      } else {
        setCooldown(INACTIVE_COOLDOWN);
        setRemainingMs(0);
      }
    };

    const local = readLocalCooldown();
    if (local.active) {
      applyCooldown(local);
    }

    fetchServerCooldown().then((serverState) => {
      if (!mounted) return;
      if (
        serverState.active &&
        serverState.expiresAt &&
        serverState.expiresAt > Date.now()
      ) {
        applyCooldown(serverState);
      } else if (!local.active) {
        setCooldown(INACTIVE_COOLDOWN);
        setRemainingMs(0);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Live 1-second countdown ticker while cooldown is active
  useEffect(() => {
    if (status !== "cooldown" || !cooldown.expiresAt) {
      return;
    }

    const expiresAt = cooldown.expiresAt;

    const tick = () => {
      const left = Math.max(0, expiresAt - Date.now());
      setRemainingMs(left);

      if (left <= 0) {
        saveLocalCooldown(INACTIVE_COOLDOWN);
        setCooldown(INACTIVE_COOLDOWN);
        setJustUploaded(false);
        setSelectedFile(null);
        setStatus("idle");
        toast.success("Le délai est écoulé : vous pouvez déposer un CV.");
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [status, cooldown.expiresAt]);

  const openFilePicker = () => {
    if (status === "uploading" || status === "cooldown") return;
    inputRef.current?.click();
  };

  const handleCandidateFile = (file: File | undefined | null) => {
    if (!file || status === "cooldown") return;

    const result = validateCvFile(file);
    if (!result.valid) {
      setErrorMessage(result.error);
      toast.error(result.error);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    setProgress(0);
    setStatus("selected");
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    handleCandidateFile(file);
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (status === "uploading" || status === "cooldown") return;
    dragCounterRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (status === "uploading" || status === "cooldown") return;
    event.dataTransfer.dropEffect = "copy";
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);

    if (status === "uploading" || status === "cooldown") return;

    const files = event.dataTransfer.files;
    if (!files || files.length === 0) return;

    if (files.length > 1) {
      toast("Un seul CV sera pris en compte.", { icon: "📄" });
    }
    handleCandidateFile(files[0]);
  };

  const handleClearFile = () => {
    if (status === "uploading") return;
    setSelectedFile(null);
    setErrorMessage(null);
    setProgress(0);
    setStatus("idle");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || status === "uploading" || status === "cooldown") return;

    const check = validateCvFile(selectedFile);
    if (!check.valid) {
      setErrorMessage(check.error);
      toast.error(check.error);
      return;
    }

    setStatus("uploading");
    setErrorMessage(null);
    setProgress(8);

    try {
      const response = await uploadCvFile(selectedFile, {
        onProgress: (percent) => setProgress(percent),
      });

      const now = Date.now();
      const activeCooldown: CooldownState = response.cooldown?.active
        ? response.cooldown
        : {
            active: true,
            uploadedAt: now,
            expiresAt: now + COOLDOWN_DURATION_MS,
            remainingMs: COOLDOWN_DURATION_MS,
            fileName: response.fileName || selectedFile.name,
          };

      saveLocalCooldown(activeCooldown);
      setCooldown(activeCooldown);
      setRemainingMs(
        activeCooldown.expiresAt
          ? Math.max(0, activeCooldown.expiresAt - Date.now())
          : COOLDOWN_DURATION_MS
      );
      setJustUploaded(true);
      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      setStatus("cooldown");
      toast.success("Votre CV a été déposé avec succès !");
    } catch (error) {
      if (
        error instanceof CvUploadError &&
        error.status === 429 &&
        error.cooldown?.active
      ) {
        saveLocalCooldown(error.cooldown);
        setCooldown(error.cooldown);
        setRemainingMs(
          error.cooldown.expiresAt
            ? Math.max(0, error.cooldown.expiresAt - Date.now())
            : error.cooldown.remainingMs
        );
        setJustUploaded(false);
        setSelectedFile(null);
        setStatus("cooldown");
        toast.error(error.message);
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Impossible d'envoyer votre CV. Veuillez réessayer.";
      setErrorMessage(message);
      setStatus("selected");
      setProgress(0);
      toast.error(message);
    }
  };

  const totalDurationMs =
    cooldown.uploadedAt && cooldown.expiresAt
      ? Math.max(1000, cooldown.expiresAt - cooldown.uploadedAt)
      : COOLDOWN_DURATION_MS;
  const countdown = getCountdownParts(remainingMs, totalDurationMs);

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_INPUT}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Sélectionner votre CV (PDF, DOC ou DOCX)"
      />

      <AnimatePresence mode="wait">
        {status === "idle" && (
          <motion.div
            key="idle-dropzone"
            initial={{ opacity: 0, y: 6 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: isDragging ? 1.015 : 1,
            }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="button"
            tabIndex={0}
            aria-label="Zone de dépôt de CV : glissez votre fichier ou cliquez pour parcourir"
            onClick={openFilePicker}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openFilePicker();
              }
            }}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`group relative w-full rounded-2xl border-2 border-dashed px-4 py-4 sm:py-5 md:px-8 md:py-7 text-center transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0A922D] focus-visible:ring-offset-2 ${
              isDragging
                ? "border-[#0A922D] bg-[#E8F7EC]/60 shadow-sm"
                : "border-neutral-300 bg-white/90 hover:border-[#0A922D]/75 hover:bg-[#E8F7EC]/35"
            }`}
          >
            <motion.div
              animate={isDragging ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              className={`mx-auto flex h-9 w-9 md:h-11 md:w-11 items-center justify-center rounded-xl transition-colors ${
                isDragging
                  ? "bg-[#0A922D]/12 text-[#0A922D]"
                  : "text-[#080808] group-hover:text-[#0A922D]"
              }`}
            >
              <CloudUpload
                className="h-7 w-7 md:h-9 md:w-9"
                strokeWidth={1.9}
              />
            </motion.div>

            <p className="mt-1.5 md:mt-2.5 text-sm md:text-[17px] font-bold tracking-tight text-[#080808]">
              {isDragging ? "Relâchez votre CV ici" : "Glissez votre CV ici"}
            </p>
            <p className="mt-0.5 text-xs md:text-sm text-neutral-600">
              ou cliquez pour parcourir
            </p>

            <p className="mt-2.5 md:mt-3.5 text-[11px] md:text-xs text-neutral-500">
              <span className="hidden md:inline">
                Formats acceptés : PDF, DOC, DOCX · Taille max :{" "}
                {MAX_FILE_SIZE_LABEL}
              </span>
              <span className="md:hidden">
                PDF, DOC, DOCX · Max : {MAX_FILE_SIZE_LABEL}
              </span>
            </p>
          </motion.div>
        )}

        {(status === "selected" || status === "uploading") && selectedFile && (
          <motion.div
            key="selected-card"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-full rounded-2xl border bg-white/95 p-3.5 md:p-5 shadow-xs transition-colors ${
              isDragging
                ? "border-[#0A922D] bg-[#E8F7EC]/50"
                : "border-neutral-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F7EC] text-[#0A922D]">
                <FileText className="h-5 w-5 md:h-6 md:w-6" strokeWidth={1.9} />
              </div>

              <div className="min-w-0 flex-1 text-left">
                <p
                  className="truncate text-xs md:text-sm font-bold text-[#080808]"
                  title={selectedFile.name}
                >
                  {selectedFile.name}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                  <span className="rounded-full border border-neutral-200/80 bg-[#F6F7F9] px-2 py-0.5 text-[10px] font-bold text-[#080808]">
                    {getExtensionBadge(selectedFile.name)}
                  </span>
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span className="text-neutral-300">·</span>
                  <span className="font-medium text-[#0A922D]">
                    {status === "uploading"
                      ? `Envoi ${progress}%`
                      : "Prêt à envoyer"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={openFilePicker}
                  disabled={status === "uploading"}
                  title="Changer de fichier"
                  aria-label="Changer de fichier"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#080808] disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={status === "uploading"}
                  title="Supprimer le fichier"
                  aria-label="Supprimer le fichier"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Live progress bar during upload */}
            {status === "uploading" && (
              <div className="mt-2.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                  <motion.div
                    initial={{ width: "6%" }}
                    animate={{ width: `${Math.max(8, progress)}%` }}
                    transition={{ ease: "easeOut", duration: 0.2 }}
                    className="h-full rounded-full bg-[#0A922D]"
                  />
                </div>
              </div>
            )}

            {/* Inline error banner when upload fails so user can retry right away */}
            {errorMessage && status === "selected" && (
              <div
                role="alert"
                className="mt-2.5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/90 px-3 py-2 text-left text-[11px] text-red-700"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Pre-submit single participation reminder */}
            {status === "selected" && !errorMessage && (
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#0A922D]" />
                <span>
                  Vérifiez bien ce CV : un seul envoi est autorisé toutes les{" "}
                  {COOLDOWN_HOURS} h.
                </span>
              </p>
            )}

            <button
              type="button"
              onClick={handleUpload}
              disabled={status === "uploading"}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0A922D] px-6 py-2.5 md:py-3 text-xs md:text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#087A25] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80 cursor-pointer"
            >
              {status === "uploading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Envoi en cours…</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Envoyer mon CV</span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {status === "cooldown" && (
          <motion.div
            key="cooldown-card"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.26, ease: "easeOut" }}
            className="w-full rounded-2xl border border-[#0A922D]/25 bg-white/95 px-4 py-3.5 md:px-6 md:py-5 text-center shadow-xs"
          >
            {/* Status Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F7EC] px-3 py-1 text-[11px] font-semibold text-[#0A922D]">
              {justUploaded ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>CV enregistré avec succès</span>
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  <span>Participation déjà enregistrée</span>
                </>
              )}
            </div>

            <h2 className="mt-2 text-sm md:text-base font-bold tracking-tight text-[#080808]">
              {justUploaded
                ? "Merci ! Votre CV est bien reçu."
                : "Un seul envoi est autorisé toutes les 6 h"}
            </h2>

            <p className="mx-auto mt-1 max-w-sm text-[11px] md:text-xs leading-snug text-neutral-600">
              {cooldown.fileName ? (
                <>
                  Fichier reçu :{" "}
                  <span className="font-semibold text-[#080808]">
                    {cooldown.fileName}
                  </span>
                  .{" "}
                </>
              ) : null}
              {justUploaded
                ? "Finalisez votre accord de diffusion sur WhatsApp."
                : "Vous pourrez déposer un nouveau CV à la fin du compte à rebours."}
            </p>

            {/* Live 6-hour Countdown Timer */}
            <div
              className="mt-3 flex items-center justify-center gap-1.5 md:gap-2"
              aria-label={`Prochain dépôt possible dans ${countdown.hours} heures ${countdown.minutes} minutes et ${countdown.seconds} secondes`}
            >
              <div className="min-w-[54px] md:min-w-[64px] rounded-xl border border-neutral-200/80 bg-[#F6F7F9] px-2 py-1.5">
                <span className="block text-base md:text-lg font-bold leading-none tabular-nums text-[#080808]">
                  {countdown.hours}
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                  heures
                </span>
              </div>

              <span
                className="text-base font-bold text-[#0A922D]"
                aria-hidden="true"
              >
                :
              </span>

              <div className="min-w-[54px] md:min-w-[64px] rounded-xl border border-neutral-200/80 bg-[#F6F7F9] px-2 py-1.5">
                <span className="block text-base md:text-lg font-bold leading-none tabular-nums text-[#080808]">
                  {countdown.minutes}
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                  min
                </span>
              </div>

              <span
                className="text-base font-bold text-[#0A922D]"
                aria-hidden="true"
              >
                :
              </span>

              <div className="min-w-[54px] md:min-w-[64px] rounded-xl border border-neutral-200/80 bg-[#F6F7F9] px-2 py-1.5">
                <span className="block text-base md:text-lg font-bold leading-none tabular-nums text-[#080808]">
                  {countdown.seconds}
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                  sec
                </span>
              </div>
            </div>

            {/* Subtle Cooldown Progress Bar */}
            <div className="mx-auto mt-2.5 max-w-xs">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-[#0A922D] transition-all duration-700"
                  style={{ width: `${Math.max(4, countdown.progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Direct WhatsApp CTA */}
            <div className="mt-3">
              <a
                href={WHATSAPP_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#0A922D] px-5 py-2 md:py-2.5 text-xs md:text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#087A25] active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" mono />
                <span>Continuer sur WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-85" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
