# SIH 2026 PS Explorer

Neobrutalism UI for browsing all **226** Smart India Hackathon 2026 problem statements.

- Team-relevance score + flags (hardware / ECE / IoT / energy profile)
- Content-inferred **domain** (site Theme field is unreliable)
- Full **10-factor** decode + SWOT + Go/No-Go on every PS
- Local shortlist (browser `localStorage`)

## Live site

https://riyaz-ahamed-07.github.io/sih2026-ps-explorer/

## Run locally

```bash
npm install
npm run dev
```

## Regenerate data

```bash
python scripts\generate_data.py
```

Source CSV: `C:\Users\thahs\Downloads\sih2026_problem_statements.csv`

## Design

Uses the neobrutalism tokens from `awesome-design-skills/skills/neobrutalism` (primary `#FDC800`, secondary `#432DD7`, bold borders, Inter + JetBrains Mono).
