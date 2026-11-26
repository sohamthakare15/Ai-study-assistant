import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PREFIX = "enc:v1:";
const ALGORITHM = "aes-256-gcm";
const PLACEHOLDERS = new Set([
  "YOUR_GEMINI_API_KEY_HERE",
  "MY_GEMINI_API_KEY",
  "YOUR_MODEL_NAME_HERE",
]);

function normalizeMasterKey(rawKey: string): Buffer {
  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }
  return crypto.createHash("sha256").update(trimmed, "utf8").digest();
}

function getEncryptionKey(): Buffer | null {
  const envKey = process.env.ENCRYPTION_KEY?.trim();
  if (envKey) {
    return normalizeMasterKey(envKey);
  }

  const vaultKeyPath = path.resolve(process.cwd(), ".vault.key");
  if (fs.existsSync(vaultKeyPath)) {
    const fileKey = fs.readFileSync(vaultKeyPath, "utf8").trim();
    if (fileKey) {
      return normalizeMasterKey(fileKey);
    }
  }

  return null;
}

export function encryptSecret(plaintext: string, masterKeyHex: string): string {
  const key = normalizeMasterKey(masterKeyHex);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string, masterKey: Buffer): string {
  if (!payload.startsWith(PREFIX)) {
    throw new Error("INVALID_ENCRYPTED_SECRET_FORMAT");
  }

  const parts = payload.slice(PREFIX.length).split(":");
  if (parts.length !== 3) {
    throw new Error("INVALID_ENCRYPTED_SECRET_FORMAT");
  }

  const [ivHex, authTagHex, cipherHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const ciphertext = Buffer.from(cipherHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, masterKey, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8").trim();
}

function sanitizeRawKey(raw?: string): string | null {
  if (!raw) return null;
  let key = raw.trim();

  if (key.includes("GEMINI_MODEL=")) {
    key = key.split("GEMINI_MODEL=")[0].trim();
  }

  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }

  if (!key || PLACEHOLDERS.has(key)) {
    return null;
  }

  return key;
}

/**
 * Resolves the Gemini API key from encrypted env/vault storage first,
 * falling back to standard GEMINI_API_KEY for cloud secret managers.
 */
export function resolveGeminiApiKey(): string | null {
  const encryptedCandidate =
    sanitizeRawKey(process.env.GEMINI_API_KEY_ENC) ||
    (process.env.GEMINI_API_KEY?.trim().startsWith(PREFIX)
      ? sanitizeRawKey(process.env.GEMINI_API_KEY)
      : null);

  if (encryptedCandidate && encryptedCandidate.startsWith(PREFIX)) {
    const masterKey = getEncryptionKey();
    if (!masterKey) {
      throw new Error("ENCRYPTION_KEY_MISSING");
    }
    try {
      const decrypted = sanitizeRawKey(decryptSecret(encryptedCandidate, masterKey));
      if (!decrypted) {
        throw new Error("GEMINI_KEY_NOT_CONFIGURED");
      }
      return decrypted;
    } catch (err) {
      if (err instanceof Error && err.message === "GEMINI_KEY_NOT_CONFIGURED") {
        throw err;
      }
      throw new Error("GEMINI_KEY_DECRYPTION_FAILED");
    }
  }

  return sanitizeRawKey(process.env.GEMINI_API_KEY);
}
