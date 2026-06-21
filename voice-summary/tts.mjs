#!/usr/bin/env node
// Voice-summary text-to-speech via fal.ai ElevenLabs Turbo v2.5.
// Usage:
//   node tts.mjs --out /tmp/out.mp3 <<'EOF'
//   text to speak
//   EOF
//   node tts.mjs --text "hello" --voice Aria --no-play
//
// API key: set FAL_KEY in your environment, or put it in a `.env` file
// next to this script (see .env.example). Get a key at https://fal.ai/dashboard/keys
import { fal } from "@fal-ai/client";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---- parse args ----
const args = process.argv.slice(2);
let out = null;
let voice = "Aria";
let text = null;
let play = true;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--out" || a === "-o") out = args[++i];
  else if (a === "--voice" || a === "-v") voice = args[++i];
  else if (a === "--text" || a === "-t") text = args[++i];
  else if (a === "--no-play") play = false;
  else if (!a.startsWith("-") && text === null) text = a;
}
// Fall back to stdin when no inline text was given.
if (text === null) {
  try { text = readFileSync(0, "utf8").trim(); } catch { text = ""; }
}
if (!text) {
  console.error("No text provided. Pass --text \"...\" or pipe text via stdin.");
  process.exit(1);
}

// ---- resolve API key: env first, then a local .env next to this script ----
let key = process.env.FAL_KEY;
if (!key) {
  const envPath = join(__dirname, ".env");
  if (existsSync(envPath)) {
    const m = readFileSync(envPath, "utf8").match(/FAL_KEY\s*=\s*["']?([^"'\s]+)["']?/);
    if (m) key = m[1];
  }
}
if (!key) {
  console.error(
    "No fal API key found.\n" +
    "Set FAL_KEY in your environment, or copy .env.example to .env and add your key.\n" +
    "Get a key at https://fal.ai/dashboard/keys"
  );
  process.exit(1);
}
fal.config({ credentials: key });

// ---- output path ----
if (!out) {
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  out = resolve(process.cwd(), `voice-summary-${ts}.mp3`);
} else {
  out = resolve(out);
}

// ---- generate ----
const result = await fal.subscribe("fal-ai/elevenlabs/tts/turbo-v2.5", {
  input: {
    text,
    voice,
    stability: 0.5,
    similarity_boost: 0.75,
    speed: 1.2,
    apply_text_normalization: "auto",
  },
});

const url = result?.data?.audio?.url;
if (!url) {
  console.error("No audio URL in result:", JSON.stringify(result, null, 2));
  process.exit(1);
}

const res = await fetch(url);
if (!res.ok) {
  console.error(`Failed to download audio: ${res.status} ${res.statusText}`);
  process.exit(1);
}
writeFileSync(out, Buffer.from(await res.arrayBuffer()));
console.log("Saved:", out);

if (play) {
  // macOS: afplay. Linux: try ffplay/mpg123 if available. Otherwise just keep the file.
  const players = [["afplay", [out]], ["ffplay", ["-nodisp", "-autoexit", out]], ["mpg123", [out]]];
  for (const [bin, a] of players) {
    try { execFileSync(bin, a, { stdio: "ignore" }); break; }
    catch { /* try next */ }
  }
}
