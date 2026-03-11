# RepoDoctor – AI Coding Rules

These rules MUST be followed in every session without exception.

---

## Before Writing Any Code

1. Read `PROJECT_PLAN.md` — understand what the project does
2. Read `ARCHITECTURE.md` — understand folder structure and data contracts
3. Read `PROJECT_STATE.md` — understand what is done and what is next
4. Read `TODO.md` — find the next unchecked task
5. Read `MODULE_REGISTRY.md` — confirm module status

Do not write code before reading these files.

---

## During Development

**Rule 1 — One module per session**  
Implement only ONE module per session. Do not jump ahead.

**Rule 2 — Do not touch completed modules**  
Never modify a module marked ✅ in MODULE_REGISTRY.md unless explicitly told to.

**Rule 3 — Follow data contracts exactly**  
All module inputs and outputs must match the formats defined in ARCHITECTURE.md.

**Rule 4 — Keep modules small**  
Each file should stay under 150 lines. If it grows larger, split it.

**Rule 5 — No unnecessary dependencies**  
Use only Node.js built-in modules unless a dependency is explicitly approved.  
Approved external dependencies: `express`, `axios` (for GitHub fetching only).

**Rule 6 — No frontend frameworks**  
The web UI must use only HTML, CSS, and vanilla JavaScript.

**Rule 7 — Ask before adding features**  
Do not add features not listed in PROJECT_PLAN.md or TODO.md without asking first.

**Rule 8 — Prefer simple logic**  
Write deterministic, straightforward code. Avoid clever abstractions.

---

## After Completing a Module

Update these files before ending the session:

1. **PROJECT_STATE.md** — mark module as completed, update "Current Task" to next item
2. **TODO.md** — check off completed task: `[x]`
3. **MODULE_REGISTRY.md** — change status to ✅ complete, fill in session number
4. **SESSION_LOG.md** — add a new session entry describing what was built

---

## If Something Is Unclear

Ask before implementing. Do not guess.

---

## Recovery Rule

If a module is broken or wrong:
1. Change its status in MODULE_REGISTRY.md to ❌ broken
2. Delete the broken file
3. In the next session, regenerate only that file
4. Never try to fix deeply broken code — regenerate it clean
