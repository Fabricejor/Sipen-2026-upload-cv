"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  COOLDOWN_DURATION_MS,
  INACTIVE_COOLDOWN,
  type CooldownState,
} from "@/lib/cooldown";
import { ACCEPTED_FILE_INPUT, validateCvFile } from "@/lib/cv-validation";
import {
  CvUploadError,
  fetchServerCooldown,
  readLocalCooldown,
  saveLocalCooldown,
  uploadCvFile,
} from "@/lib/upload-cv";
import { UploadDropzone } from "@/components/upload/UploadDropzone";
import { SelectedFileCard } from "@/components/upload/SelectedFileCard";
import { UploadProgress } from "@/components/upload/UploadProgress";
import { CooldownCard } from "@/components/upload/CooldownCard";

type UploadStatus = "idle" | "selected" | "uploading" | "cooldown";

export function UploadCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [status, setStatus] = useState<UploadStatus>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [cooldown, setCooldown] = useState<CooldownState>(INACTIVE_COOLDOWN);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [justUploaded, setJustUploaded] = useState(false);

  // Sync cooldown immediately from local mirror, then authoritatively with GET /api/cvs/upload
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
      abortControllerRef.current?.abort();
    };
  }, []);

  // Live 1-second countdown timer for the 6-hour cooldown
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
        toast.info("Le délai de 6 heures est écoulé : vous pouvez déposer un CV.");
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [status, cooldown.expiresAt]);

  const resetFileInput = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleBrowseClick = () => {
    if (status === "uploading" || status === "cooldown") return;
    inputRef.current?.click();
  };

  const handleFileSelect = (file: File, extraCount = 0) => {
    if (status === "uploading" || status === "cooldown") return;

    if (extraCount > 0) {
      toast.info("Un seul CV est pris en compte à la fois.");
    }

    const result = validateCvFile(file);
    if (!result.valid) {
      setErrorMessage(result.error);
      toast.error(result.error);
      resetFileInput();
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    setProgress(0);
    setStatus("selected");
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemoveFile = () => {
    if (status === "uploading") return;
    setSelectedFile(null);
    setErrorMessage(null);
    setProgress(0);
    setStatus("idle");
    resetFileInput();
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile || status === "uploading" || status === "cooldown") return;

    const check = validateCvFile(selectedFile);
    if (!check.valid) {
      setErrorMessage(check.error);
      toast.error(check.error);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("uploading");
    setErrorMessage(null);
    setProgress(8);

    try {
      const response = await uploadCvFile(selectedFile, {
        signal: controller.signal,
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
      resetFileInput();
      setStatus("cooldown");
      toast.success("Votre CV a été enregistré avec succès pour le SIPEN 2026.");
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
        resetFileInput();
        setStatus("cooldown");
        toast.error(error.message);
        return;
      }

      if (error instanceof CvUploadError && error.status === 499) {
        setStatus("selected");
        setProgress(0);
        toast.info("Envoi annulé.");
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
    } finally {
      abortControllerRef.current = null;
    }
  };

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
          <UploadDropzone
            key="dropzone"
            onFileSelect={handleFileSelect}
            onBrowseClick={handleBrowseClick}
            errorMessage={errorMessage}
          />
        )}

        {status === "selected" && selectedFile && (
          <SelectedFileCard
            key="selected"
            file={selectedFile}
            errorMessage={errorMessage}
            onReplaceClick={handleBrowseClick}
            onDropReplace={(file) => handleFileSelect(file)}
            onRemove={handleRemoveFile}
            onConfirmUpload={handleConfirmUpload}
          />
        )}

        {status === "uploading" && selectedFile && (
          <UploadProgress
            key="uploading"
            file={selectedFile}
            progress={progress}
            onCancel={handleCancelUpload}
          />
        )}

        {status === "cooldown" && (
          <CooldownCard
            key="cooldown"
            cooldown={cooldown}
            remainingMs={remainingMs}
            justUploaded={justUploaded}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
