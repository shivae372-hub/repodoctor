# Contributing to RepoDoctor

Thank you for considering a contribution! Here is everything you need to know.

---

## Quick start

```bash
git clone https://github.com/shivae372-hub/repodoctor.git
cd repodoctor
npm install
npm test          # make sure everything passes before you change anything
```

---

## How to contribute

1. **Open an issue first** for anything non-trivial — bugs, new analyzers, API changes. This avoids duplicated work and lets us align on design before you write code.
2. **Fork and branch.** Use a short, descriptive branch name: `feat/stale-deps-analyzer`, `fix/readme-regex`, etc.
3. **Write your code.** See the conventions below.
4. **Run the test suite.** `npm test` must pass with zero failures.
5. **Open a pull request** against `main`. Fill in the PR template: what changed, why, and how to test it.

---

## Adding a new analyzer

Each check lives in `analyzers/<name>Analyzer.js` and must return an object that matches the data contract:

```js
{
  issue:      String,   // unique kebab-case identifier, e.g. 'missing-changelog'
  severity:   'info' | 'warning' | 'error',
  passed:     Boolean,
  findings:   Array<{ path: String, detail: String }>,
  suggestion: String    // actionable advice shown to the user
}
```

After writing the analyzer you need to:

1. Register it in `api/scanController.js` (add import + call inside `analyzerResults`).
2. Register it in `cli/cliRunner.js` (same).
3. Add a penalty entry in `scoring/healthScore.js` using the `issue` key.
4. Write at least two tests in `tests/` (passing case + failing case).
5. Document the new check in the README table.

---

## Code conventions

- **Module size:** keep files under ~150 lines. If a file grows beyond that, it is likely doing too much.
- **No framework dependencies** in analyzers or core logic — plain Node.js only.
- **Consistent return shape:** every analyzer must always return an object (never throw silently or return `undefined`).
- **Comments:** explain *why*, not *what*. The code shows what; comments show intent and non-obvious decisions.
- **Async only when needed:** `analyzeReadme` is async because it optionally fetches from GitHub. Everything else is synchronous — keep it that way unless there is a real reason.

---

## Running tests

```bash
npm test
```

Tests live in `tests/` and use plain Node.js assertions — no external test framework. Each test file focuses on one module.

---

## Reporting bugs

Please include:

- Node.js version (`node --version`)
- Operating system
- The repository path or URL you were scanning (redact if private)
- Full console output, including any stack trace

---

## License

By contributing you agree that your changes will be licensed under the [MIT License](LICENSE).
