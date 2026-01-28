# self-assist

Local-first AI assistant for self-help + self-knowledge improvement.

It stores your notes (habits, reflections, learnings) on disk and uses simple search to retrieve relevant notes when you ask questions. It can call an OpenAI-compatible API (OpenAI, Ollama, LM Studio, etc.).

## Install

```bash
cd self-assist
npm install
npm link
```

Now you have the `self-assist` command.

## Configure

Defaults:
- Data directory: `~/.self-assist`
- Base URL: `https://api.openai.com/v1`
- Model: `gpt-4o-mini`

Environment variables:

```bash
export OPENAI_API_KEY="..."
export OPENAI_MODEL="gpt-4o-mini"
export OPENAI_BASE_URL="https://api.openai.com/v1"
export SELF_ASSIST_DIR="$HOME/.self-assist"
```

### Use Ollama (local)

```bash
export OPENAI_BASE_URL="http://127.0.0.1:11434/v1"
export OPENAI_MODEL="llama3.1"
unset OPENAI_API_KEY
```

## Workflow (recommended)

1) Capture notes daily.

```bash
self-assist init
self-assist add "I procrastinate when tasks are unclear" --tags habit,work
self-assist add "When I plan the next 10 minutes, I start quickly" --tags tactic,focus
```

2) Search your memory.

```bash
self-assist search procrastinate
```

3) Ask for coaching / plans (uses retrieved notes).

```bash
self-assist ask "Make me a 7-day plan to reduce procrastination"
```

## Commands

- `self-assist init` Create the data directory.
- `self-assist add <text> --tags a,b` Add a note.
- `self-assist list` Show notes.
- `self-assist search <query> --limit 8` Search notes.
- `self-assist ask <question> --k 6` Ask the assistant using top `k` retrieved notes.

Optional flags:
- `--dir <path>` Use a custom data directory.
- `--model <name>` Override model.
- `--base-url <url>` Override OpenAI-compatible base URL.
- `--api-key <key>` Override API key.

## How to create a “detailed assistant”

You can improve the assistant’s helpfulness by updating the system prompt in `self-assist/src/prompts.js`:

- Add your values (health, study, career).
- Add your preferred style (short answers, checklists, tough-love).
- Add a fixed template (e.g., "Summary → Root cause → 3 actions → If stuck ask 2 questions").

You can also add more memory types:

- Goals: `goals.json` with deadlines.
- Routines: `routines.json` with schedules.
- Reviews: weekly review notes and scoring.

