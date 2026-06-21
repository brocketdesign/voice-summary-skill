# Voice Summary — Claude Code skill

A [Claude Code](https://claude.com/claude-code) skill that turns text into natural
spoken audio using fal.ai's **ElevenLabs Turbo v2.5** text-to-speech model. Ask
Claude for a "voice summary," to "read it aloud," or to "say this," and it writes
an `.mp3` and plays it.

## What's included

- `SKILL.md` — the skill definition Claude Code loads.
- `tts.mjs` — the Node generator (calls fal.ai, downloads + plays the mp3).
- `package.json` — the single dependency (`@fal-ai/client`).
- `.env.example` — template for your fal.ai API key.

## Requirements

- [Claude Code](https://claude.com/claude-code)
- Node.js 18 or later
- A fal.ai account + API key — https://fal.ai/dashboard/keys
- macOS `afplay` (built in) for playback, or `ffplay`/`mpg123` on Linux

## Install

```bash
# 1. Put the skill where Claude Code finds global skills
mkdir -p ~/.claude/skills
cp -R voice-summary ~/.claude/skills/

# 2. Install the dependency
cd ~/.claude/skills/voice-summary && npm install

# 3. Add your fal.ai key
cp .env.example .env       # then edit .env and paste your key
#   ...or instead: export FAL_KEY="..."
```

## Use

In Claude Code, just ask: *"give me a voice summary of this."* Or run it directly:

```bash
node ~/.claude/skills/voice-summary/tts.mjs --out /tmp/out.mp3 <<'EOF'
Hello! This is a test of the text to speech system.
EOF
```

### Options

| Flag | Description |
| --- | --- |
| `--out <path>` / `-o` | Output mp3 path (default: timestamped file in cwd). |
| `--voice <name>` / `-v` | ElevenLabs voice (default: `Aria`). |
| `--text "..."` / `-t` | Inline text instead of stdin. |
| `--no-play` | Save the file without playing it. |

## Notes

- Model: `fal-ai/elevenlabs/tts/turbo-v2.5`.
- Voice params (stability, similarity boost, speed, normalization) live at the top
  of the `fal.subscribe(...)` call in `tts.mjs` — edit there to taste.
- This model caps `speed` at **1.2** (higher values are rejected with HTTP 422).
- Your fal.ai key is read from `FAL_KEY` (env) or a local `.env` — it is never
  transmitted anywhere except to fal.ai.

## License

MIT — do whatever you like. No warranty.
