# ClassBridge

ClassBridge is a local-first classroom copilot designed for the Kaggle [Gemma 4 Good Hackathon](https://www.kaggle.com/competitions/gemma-4-good-hackathon). It turns one classroom artifact, such as a blackboard photo, worksheet snapshot, or pasted lesson text, into:

- a teacher-ready mini lesson plan
- differentiated learner support
- a short parent-facing summary

The idea is built to tell a strong hackathon story fast:

- Clear user: teachers managing mixed-ability classrooms
- Clear pain: one artifact has to be re-explained three different ways
- Clear product: artifact in, multilingual support pack out
- Clear deployment: local-first through Ollama + Gemma 4

## Why this can compete

This project is positioned for:

- `Future of Education`: adaptive support for the individual while helping the educator
- `Digital Equity & Inclusivity`: multilingual and low-connectivity support
- `Ollama` special technology track: local Gemma 4 deployment

It is not a leaderboard competition where the best score wins. This hackathon is judged more like a product build, so storytelling, user focus, and real usability matter a lot.

## What the app does

1. Accepts a worksheet photo, blackboard photo, or text prompt.
2. Grounds the lesson in extracted evidence from the artifact.
3. Builds a teacher plan, learner differentiation paths, and parent support.
4. Includes a demo mode so the project is always presentable.
5. Includes a real Ollama mode so you can run Gemma 4 locally for the actual demo and repo.

## Run it

Node is enough. There are no npm dependencies.

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## Demo mode

Use Demo mode first. It gives you an instant version of the story, UI, and product flow without installing anything else.

This is useful for:

- polishing the pitch
- recording a first walkthrough
- refining the README and screenshots

## Ollama mode

To run the real local model path, install Ollama and pull a Gemma 4 model. The app defaults to:

```bash
OLLAMA_MODEL=gemma4:e4b
```

If you want a different local model tag, set `OLLAMA_MODEL` before running the server.

Example:

```bash
$env:OLLAMA_MODEL="gemma4:e4b"
npm start
```

The app expects Ollama at:

```bash
http://127.0.0.1:11434
```

Override with `OLLAMA_BASE_URL` if needed.

## Project structure

- `server.mjs`: tiny Node server and API routes
- `lib/agent.mjs`: Ollama + Gemma 4 classroom agent pipeline
- `lib/tools.mjs`: local support tools and tool schemas
- `lib/demo-data.mjs`: demo scenarios and deterministic output packs
- `public/`: frontend
- `docs/`: submission assets
- `tests/`: basic validation

## How to pitch it

Use this positioning:

> "ClassBridge helps teachers in low-connectivity, multilingual classrooms turn one lesson artifact into three outputs: a teacher explanation, learner differentiation, and a parent-facing summary. It runs locally via Ollama and Gemma 4, so schools are not blocked by unstable internet."

## Submission checklist

- Record one short demo in Demo mode to polish the narrative.
- Record one short demo in Ollama mode for credibility.
- Add screenshots to the README.
- Put the writeup from `docs/SUBMISSION_WRITEUP.md` into the Kaggle submission form.
- Use `docs/VIDEO_SCRIPT.md` as your 3-minute recording outline.

## Important honesty note

No one can guarantee a top-10 finish in a judged hackathon. What this starter gives you is a stronger strategic position:

- a concrete, judge-friendly use case
- a clean repo you can publish quickly
- a real local Gemma 4 integration path
- a story that maps well to both impact and technical tracks
