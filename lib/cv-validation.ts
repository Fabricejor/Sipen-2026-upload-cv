export const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;
export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number];

export const ALLOWED_MIME_TYPES = new Set<string>([
  "application/pdf",
  "application/x-pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export const MAX_FILE_SIZE_MB = 500;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_FILE_SIZE_LABEL = `${MAX_FILE_SIZE_MB} Mo`;

export const ACCEPTED_FILE_INPUT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const DEFAULT_SOURCE_REF = "SIPEN-2026";

export type FileValidationResult =
  | { valid: true; extension: AllowedExtension }
  | { valid: false; error: string };

export function getFileExtension(fileName: string): string {
  const trimmed = fileName.trim().toLowerCase();
  const dotIndex = trimmed.lastIndexOf(".");
  if (dotIndex <= 0 || dotIndex === trimmed.length - 1) {
    return "";
  }
  return trimmed.slice(dotIndex);
}

export function isAllowedExtension(ext: string): ext is AllowedExtension {
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

export function validateCvFile(file: {
  name: string;
  size: number;
  type: string;
}): FileValidationResult {
  if (!file || !file.name) {
    return {
      valid: false,
      error: "Aucun fichier sélectionné. Veuillez choisir un CV au format PDF, DOC ou DOCX.",
    };
  }

  const extension = getFileExtension(file.name);
  if (!isAllowedExtension(extension)) {
    return {
      valid: false,
      error: "Format non pris en charge. Veuillez déposer un fichier PDF, DOC ou DOCX.",
    };
  }

  // Some browsers or OSes report an empty MIME type or application/octet-stream for .doc/.docx
  const mime = file.type.trim().toLowerCase();
  if (
    mime &&
    mime !== "application/octet-stream" &&
    !ALLOWED_MIME_TYPES.has(mime)
  ) {
    return {
      valid: false,
      error: "Le type du fichier ne correspond pas à un document PDF, DOC ou DOCX valide.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "Le fichier sélectionné est vide. Veuillez choisir un CV valide.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Le fichier dépasse la taille maximale autorisée (${MAX_FILE_SIZE_LABEL}).`,
    };
  }

  return { valid: true, extension };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} o`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(".", ",")} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace(".", ",")} Mo`;
}

export function getExtensionBadge(fileName: string): string {
  const ext = getFileExtension(fileName);
  return ext ? ext.slice(1).toUpperCase() : "CV";
}
