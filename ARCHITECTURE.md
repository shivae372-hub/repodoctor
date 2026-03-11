# RepoDoctor – Architecture

## Folder Structure

```
repodoctor/
│
├── core/
│   ├── repoLoader.js        # Downloads GitHub repos (optional, Phase 2)
│   └── fileScanner.js       # Scans folders, returns file list with sizes
│
├── analyzers/
│   ├── largeFileAnalyzer.js     # Detects files >5MB
│   ├── licenseAnalyzer.js       # Detects missing LICENSE file
│   ├── readmeAnalyzer.js        # Checks README sections
│   ├── testsAnalyzer.js         # Detects missing tests folder
│   └── nodeModulesAnalyzer.js   # Detects committed node_modules
│
├── scoring/
│   └── healthScore.js       # Calculates health score from analyzer results
│
├── report/
│   └── reportFormatter.js   # Formats results into readable report object
│
├── cli/
│   └── cliRunner.js         # CLI entry point
│
├── api/
│   └── scanController.js    # Express API endpoint /api/scan
│
├── web/
│   ├── index.html           # Web dashboard UI
│   ├── app.js               # Frontend JS
│   └── styles.css           # Styles
│
├── utils/
│   └── fileUtils.js         # Shared helpers (path, size formatting, etc.)
│
└── tests/
    ├── testFileScanner.js
    ├── testLargeFile.js
    ├── testLicense.js
    └── testHealthScore.js
```

---

## Data Contracts

Every module must follow these input/output formats exactly.

### fileScanner output
```js
{
  rootPath: "/path/to/repo",
  files: [
    { path: "src/index.js", size: 2048 },
    { path: "assets/video.mp4", size: 18000000 }
  ]
}
```

### Analyzer input
All analyzers receive `scanResult` (fileScanner output).

### Analyzer output
All analyzers return:
```js
{
  issue: "large-files",          // unique issue ID string
  severity: "warning",           // "warning" | "error"
  passed: false,                 // true = no issue found
  findings: [                    // array of specific findings (can be empty)
    { path: "assets/video.mp4", detail: "18MB" }
  ],
  suggestion: "Move large files to Git LFS or cloud storage."
}
```

### healthScore input
Array of analyzer results (above format).

### healthScore output
```js
{
  score: 72,
  maxScore: 100,
  grade: "C"
}
```

### reportFormatter output
```js
{
  score: 72,
  grade: "C",
  issues: [ ...analyzer results with passed: false ],
  passed: [ ...analyzer results with passed: true ],
  suggestions: [ "Add a LICENSE file", "Create /tests folder" ]
}
```

---

## Score Grade System

| Score | Grade |
|---|---|
| 90-100 | A |
| 75-89 | B |
| 60-74 | C |
| 40-59 | D |
| 0-39 | F |

---

## Module Rules
1. Each module does ONE thing only
2. No module imports from another module except through contracts above
3. `utils/fileUtils.js` is the only shared utility — all modules can import it
4. Analyzers must never import each other
5. `healthScore.js` only imports analyzer results, never runs analyzers itself
