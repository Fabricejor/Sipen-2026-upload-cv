import type { AllowedExtension } from "@/lib/cv-validation";

const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const OLE2_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]; // Legacy .doc (CFBF)
const RTF_SIGNATURE = [0x7b, 0x5c, 0x72, 0x74, 0x66]; // {\rtf (Word sometimes saves RTF as .doc)
const ZIP_LOCAL_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]; // .docx (OOXML ZIP)
const ZIP_EMPTY_SIGNATURE = [0x50, 0x4b, 0x05, 0x06];

function startsWithSignature(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) {
    return false;
  }
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[i] !== signature[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Validates the real binary file header (magic bytes) against the claimed extension.
 * Only inspects the first 16 bytes so large files up to 500 Mo stay memory-safe.
 */
export async function verifyCvMagicBytes(
  file: Blob,
  extension: AllowedExtension
): Promise<{ valid: true } | { valid: false; error: string }> {
  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(headerBuffer);

  if (bytes.length < 4) {
    return {
      valid: false,
      error: "Le fichier semble corrompu ou incomplet.",
    };
  }

  if (extension === ".pdf") {
    // Allow optional UTF-8 BOM or leading whitespace before %PDF-
    const isPdf =
      startsWithSignature(bytes, PDF_SIGNATURE) ||
      new TextDecoder("latin1").decode(bytes).includes("%PDF-");

    if (!isPdf) {
      return {
        valid: false,
        error: "Le contenu du fichier ne correspond pas à un document PDF valide.",
      };
    }
    return { valid: true };
  }

  if (extension === ".docx") {
    const isZip =
      startsWithSignature(bytes, ZIP_LOCAL_SIGNATURE) ||
      startsWithSignature(bytes, ZIP_EMPTY_SIGNATURE);

    if (!isZip) {
      return {
        valid: false,
        error: "Le contenu du fichier ne correspond pas à un document Word (.docx) valide.",
      };
    }
    return { valid: true };
  }

  // .doc (OLE2 CFBF, RTF-backed .doc, or OOXML saved with .doc extension)
  const isDoc =
    startsWithSignature(bytes, OLE2_SIGNATURE) ||
    startsWithSignature(bytes, RTF_SIGNATURE) ||
    startsWithSignature(bytes, ZIP_LOCAL_SIGNATURE);

  if (!isDoc) {
    return {
      valid: false,
      error: "Le contenu du fichier ne correspond pas à un document Word (.doc) valide.",
    };
  }

  return { valid: true };
}
