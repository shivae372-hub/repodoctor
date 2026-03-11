# RepoDoctor – TODO

## PHASE 1 – Utilities & Core Scanner
- [x] `utils/fileUtils.js` — formatSize(), getExtension()
- [x] `core/fileScanner.js` — recursive folder scan, returns file list

## PHASE 2 – Analyzers
- [x] `analyzers/largeFileAnalyzer.js` — detect files >5MB
- [x] `analyzers/licenseAnalyzer.js` — detect missing LICENSE file
- [x] `analyzers/testsAnalyzer.js` — detect missing tests folder
- [x] `analyzers/readmeAnalyzer.js` — check README has Installation, Usage, License sections
- [x] `analyzers/nodeModulesAnalyzer.js` — detect committed node_modules

## PHASE 3 – Scoring
- [x] `scoring/healthScore.js` — calculate score + grade from analyzer results

## PHASE 4 – Report
- [x] `report/reportFormatter.js` — format results into clean report object

## PHASE 5 – CLI
- [x] `cli/cliRunner.js` — run scan from terminal, print formatted report

## PHASE 6 – API
- [x] `api/scanController.js` — Express POST /api/scan endpoint
- [x] `server.js` — main Express server entry point

## PHASE 7 – Web UI
- [x] `web/index.html` — dashboard page with input + results section
- [x] `web/styles.css` — clean minimal styles
- [x] `web/app.js` — fetch API, render results

## PHASE 8 – Tests
- [x] `tests/testFileScanner.js`
- [x] `tests/testLargeFile.js`
- [x] `tests/testLicense.js`
- [x] `tests/testHealthScore.js`

## PHASE 9 – Polish
- [x] Add README.md with demo GIF + example output
- [x] Add package.json with correct scripts
- [x] Add .gitignore
