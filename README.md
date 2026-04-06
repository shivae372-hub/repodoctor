# RepoDoctor 🏥

**A command-line and web tool that diagnoses the health of any Git repository in seconds.**

RepoDoctor scans a local folder or a public GitHub URL, runs a suite of automated checks, and produces an actionable health report with a 0–100 score. It was built to answer a simple question: *"How maintainable and professional is this repo?"*

---

## Why it exists

Every developer has opened a repository and found no LICENSE, no tests, 200 MB of committed `node_modules`, or a README that just says "TODO." RepoDoctor automates the triage — in one command you get a concrete score and a prioritised fix list.

---

## Demo

```
$ repodoctor scan ./my-project

🔍 RepoDoctor — Repository Health Report
==================================================

📊 Health Score: 65/100  (Grade: C)

❌ Issues Found:

  WARNING: missing-license
    - LICENSE  (No license file found)
    💡 Add a LICENSE file. Use https://choosealicense.com

  WARNING: missing-gitignore
    - .gitignore  (No .gitignore file found)
    💡 Add a .gitignore to prevent committing build artefacts and secrets.

  WARNING: readme-sections
    - README.md  (Missing Installation section)
    💡 Add Installation, Usage, and License sections to README.md

✅ Passed Checks:
  - large-files
  - missing-tests
  - node-modules-committed

💡 Suggestions:
  1. Add a LICENSE file. Use https://choosealicense.com
  2. Add a .gitignore to prevent committing build artefacts and secrets.
  3. Add Installation, Usage, and License sections to README.md

==================================================
```

---

## Checks performed

| Check | Penalty | What it looks for |
|---|---|---|
| Large files | −10 | Any file over 5 MB |
| Missing LICENSE | −15 | Absence of any `LICENSE*` file |
| Missing tests | −10 | No `test/`, `tests/`, `__tests__/`, or `spec/` directory |
| README sections | −5 | Missing Installation, Usage, or License headings |
| Committed `node_modules` | −20 | `node_modules/` tracked in version control |
| Missing `.gitignore` | −10 | No `.gitignore` file at the repo root |

## Score grades

| Score | Grade |
|---|---|
| 90–100 | A — Excellent |
| 75–89 | B — Good |
| 60–74 | C — Moderate |
| 40–59 | D — Poor |
| 0–39 | F — Critical |

---

## Installation

**Requirements:** Node.js 14 or later.

```bash
git clone https://github.com/shivae372-hub/repodoctor.git
cd repodoctor
npm install
```

To use the `repodoctor` command globally:

```bash
npm link
```

---

## Usage

### CLI

```bash
# Scan a local repository
repodoctor scan /path/to/your/repo

# Scan the current directory
repodoctor scan .

# Or run without installing globally
node cli/cliRunner.js scan /path/to/your/repo
```

Exit codes: `0` = score ≥ 70, `1` = score < 70, `2` = scan error.

### Web UI

```bash
npm start
# Open http://localhost:3000
```

Enter a local path **or** a public GitHub URL (e.g. `https://github.com/owner/repo`) and click **Scan Repository**.

### REST API

```bash
# Scan a local path
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"path": "/path/to/repo"}'

# Scan a GitHub repo
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"path": "https://github.com/expressjs/express"}'
```

**Response shape:**

```json
{
  "success": true,
  "data": {
    "score": 85,
    "grade": "B",
    "issues": [
      {
        "issue": "missing-license",
        "severity": "warning",
        "findings": [{ "path": "LICENSE", "detail": "No license file found" }],
        "suggestion": "Add a LICENSE file. Use https://choosealicense.com"
      }
    ],
    "passed": [
      { "issue": "large-files", "severity": "info" }
    ],
    "suggestions": ["Add a LICENSE file. Use https://choosealicense.com"]
  },
  "metadata": {
    "scannedPath": "https://github.com/expressjs/express",
    "filesCount": 312,
    "timestamp": "2026-04-05T10:23:00.000Z"
  }
}
```

---

## Architecture

RepoDoctor is intentionally modular — each concern lives in its own file and each module stays under ~150 lines.

```
repodoctor/
├── core/
│   └── fileScanner.js          # Recursive directory walker
├── analyzers/
│   ├── largeFileAnalyzer.js    # Files > 5 MB
│   ├── licenseAnalyzer.js      # LICENSE file presence
│   ├── testsAnalyzer.js        # Test directory presence
│   ├── readmeAnalyzer.js       # README section coverage
│   ├── nodeModulesAnalyzer.js  # Committed node_modules
│   └── gitignoreAnalyzer.js    # .gitignore presence
├── scoring/
│   └── healthScore.js          # Penalty-based scoring
├── report/
│   └── reportFormatter.js      # Shapes the final report object
├── cli/
│   └── cliRunner.js            # CLI entry point
├── api/
│   └── scanController.js       # Express REST controller
├── web/
│   ├── index.html              # Web dashboard (vanilla HTML/CSS/JS)
│   ├── app.js
│   └── styles.css
├── utils/
│   └── fileUtils.js            # formatSize, getExtension helpers
└── tests/
    ├── testFileScanner.js
    ├── testLargeFile.js
    ├── testLicense.js
    └── testHealthScore.js
```

**Data flow:**

```
Input path / GitHub URL
       │
       ▼
  fileScanner.js  →  { rootPath, files[] }
       │
       ▼
  analyzers/*     →  AnalyzerResult[]
       │
       ▼
  healthScore.js  →  { score, grade }
       │
       ▼
  reportFormatter →  Final report JSON
       │
       ▼
  CLI print  /  HTTP response  /  Web dashboard
```

---

## Running tests

```bash
npm test
```

Tests use Node's built-in capabilities — no external test framework required.

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 14+ |
| Web server | Express 5 |
| HTTP client | Axios (GitHub API) |
| Frontend | Vanilla HTML · CSS · JavaScript |
| Tests | Plain Node.js assertions |
| CI | GitHub Actions |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Short version: fork → feature branch → `npm test` passes → pull request.

---

## License

MIT — see [LICENSE](LICENSE).

---

## Built by

**Shiva Kumar Esakki Pandiyan** — electronics engineering student and self-taught developer, building tools at the intersection of software quality and developer experience.

---

*RepoDoctor — because every repo deserves a check-up.*
