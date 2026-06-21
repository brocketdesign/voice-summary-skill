---
name: voice-summary
description: Generate spoken-audio (text-to-speech) from text using fal.ai's ElevenLabs Turbo v2.5 model. Use when the user asks for a "voice summary", to "read it aloud", "say this", "make audio of", a spoken recap, or any text-to-speech output. Produces an .mp3 and plays it.
---

# Voice Summary (fal.ai + ElevenLabs TTS)

When the user asks for a voice summary or any spoken-audio output:

1. Write the text to speak (a natural, concise summary unless they gave exact words).
2. Generate and play the audio. Pass the text via stdin with a heredoc to avoid
   shell-quoting problems with long or punctuated text:

```bash
node ~/.claude/skills/voice-summary/tts.mjs --out /tmp/voice-summary.mp3 <<'EOF'
<the text to speak goes here>
EOF
```

The script writes an `.mp3` and auto-plays it (macOS `afplay`, with `ffplay`/`mpg123`
fallbacks on Linux), then prints the saved path.

## Options

- `--out <path>` / `-o` — output mp3 path (default: timestamped file in cwd).
- `--voice <name>` / `-v` — ElevenLabs voice (default: `Aria`).
- `--text "..."` / `-t` — inline text instead of stdin.
- `--no-play` — save the file without playing it.

## API key

Set `FAL_KEY` in your environment, or copy `.env.example` to `.env` (next to
`tts.mjs`) and add your key. Get one at https://fal.ai/dashboard/keys

## Notes

- Model: `fal-ai/elevenlabs/tts/turbo-v2.5`.
- Voice params (stability 0.5, similarity_boost 0.75, speed 1.2,
  apply_text_normalization auto) are set in `tts.mjs` — edit there to change them.
  Note: this model caps `speed` at 1.2 (values above are rejected with HTTP 422).
- First-time setup: `cd ~/.claude/skills/voice-summary && npm install`.
