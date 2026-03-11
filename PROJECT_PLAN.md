# RepoDoctor – Project Plan

## Goal
RepoDoctor is a lightweight repository analysis tool that scans a local folder or GitHub repository and generates a health report identifying structural issues.

The goal is to give developers quick insight into repository quality and maintainability.

The project must remain **simple, modular, and deterministic** so that AI coding tools can reliably build it module-by-module.

---

## Key Capabilities

RepoDoctor detects:
- Large files (>5MB)
- Missing LICENSE file
- Missing tests directory
- README missing standard sections (Installation, Usage, License)
- `node_modules` accidentally committed

Then calculates a **repository health score** and generates **fix suggestions**.

---

## Modes

**CLI Mode**
```
repodoctor scan <path>
```

**Web Mode**
User pastes a local folder path or GitHub repo URL into the web dashboard.

---

## Technology Stack

**Backend:** Node.js + Express  
**Frontend:** HTML + CSS + Vanilla JavaScript  
**No frontend frameworks** (no React, no Vue).

---

## Health Score System

| Issue | Penalty |
|---|---|
| Large files detected | -10 |
| Missing LICENSE | -15 |
| Missing tests folder | -10 |
| README missing sections | -5 |
| node_modules committed | -20 |

- Start score: **100**
- Minimum: **0**
- Maximum: **100**

---

## Suggestion System

Every detected issue must include a suggestion:

| Issue | Suggestion |
|---|---|
| No LICENSE | "Add a LICENSE file. Use https://choosealicense.com" |
| No tests | "Create a /tests folder and add basic tests." |
| Large files | "Move large files to cloud storage or Git LFS." |
| node_modules | "Add node_modules to .gitignore and run git rm -r --cached node_modules" |
| README missing sections | "Add Installation, Usage, and License sections to README.md" |

---

## Project Philosophy
- Modular architecture — every module is independent and replaceable
- Small files — each module under 150 lines ideally
- One module per AI coding session
- No inter-module dependencies except through defined data contracts
