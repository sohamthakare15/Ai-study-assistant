import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const envPath = path.resolve(rootDir, ".env");
const vaultKeyPath = path.resolve(rootDir, ".vault.key");

if (!fs.existsSync(envPath)) {
  console.error("❌ .env file not found.");
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, "utf8");
const lines = envContent.split(/\r?\n/);

let plainApiKey = "";
for (const line of lines) {
  const match = line.match(/^\s*GEMINI_API_KEY(?:_ENC)?\s*=\s*(.+)\s*$/);
  if (match) {
    const val = match[1].trim().replace(/^["']|["']$/g, "");
    if (val && !val.startsWith("enc:v1:")) {
      plainApiKey = val;
      break;
    }
  }
}

if (!plainApiKey || plainApiKey === "YOUR_GEMINI_API_KEY_HERE" || plainApiKey === "MY_GEMINI_API_KEY") {
  const hasEnc = lines.some((l) => /^\s*GEMINI_API_KEY_ENC\s*=\s*enc:v1:/.test(l));
  if (hasEnc) {
    console.log("✅ GEMINI_API_KEY_ENC is already encrypted in .env.");
    process.exit(0);
  }
  console.error("❌ No plaintext GEMINI_API_KEY found in .env to encrypt.");
  process.exit(1);
}

let masterKeyHex = "";
if (fs.existsSync(vaultKeyPath)) {
  masterKeyHex = fs.readFileSync(vaultKeyPath, "utf8").trim();
}
if (!/^[0-9a-fA-F]{64}$/.test(masterKeyHex)) {
  masterKeyHex = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(vaultKeyPath, `${masterKeyHex}\n`, { encoding: "utf8", mode: 0o600 });
}

const key = Buffer.from(masterKeyHex, "hex");
const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const encrypted = Buffer.concat([cipher.update(plainApiKey, "utf8"), cipher.final()]);
const authTag = cipher.getAuthTag();
const encryptedValue = `enc:v1:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;

const updatedLines = lines
  .filter((line) => !/^\s*GEMINI_API_KEY(_ENC)?\s*=/.test(line))
  .filter((line, idx, arr) => !(idx === arr.length - 1 && line === ""));

updatedLines.unshift(`GEMINI_API_KEY_ENC="${encryptedValue}"`);

fs.writeFileSync(envPath, `${updatedLines.join("\n")}\n`, { encoding: "utf8", mode: 0o600 });
console.log("🔐 Encrypted GEMINI_API_KEY into GEMINI_API_KEY_ENC in .env (AES-256-GCM).");
console.log("🗝️  Master encryption key stored in .vault.key (gitignored).");
