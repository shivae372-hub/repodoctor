#!/usr/bin/env node
/**
 * RepoDoctor - CLI Runner
 *
 * Entry point for the command-line interface.
 *
 * Usage:
 *   repodoctor scan [path]   Scan a local repository folder
 *   repodoctor scan .        Scan the current directory
 *
 * Exit codes:
 *   0  Score >= 70 (healthy)
 *   1  Score <  70 (needs attention)
 *   2  Scan error  (bad path, permission denied, etc.)
 */

'use strict';

const { scanFolder } = require('../core/fileScanner');
const { parseGitHubUrl, downloadGitHubRepo } = require('../utils/githubUtils');
const { analyzeLargeFiles } = require('../analyzers/largeFileAnalyzer');
const { analyzeLicense } = require('../analyzers/licenseAnalyzer');
const { analyzeTests } = require('../analyzers/testsAnalyzer');
const { analyzeReadme } = require('../analyzers/readmeAnalyzer');
const { analyzeNodeModules } = require('../analyzers/nodeModulesAnalyzer');
const { analyzeGitignore } = require('../analyzers/gitignoreAnalyzer');
const { calculateHealthScore } = require('../scoring/healthScore');
const { formatReport } = require('../report/reportFormatter');

/**
 * Print a formatted report to stdout.
 * @param {Object} report - Formatted report from reportFormatter
 */
function printReport(report) {
  console.log('\n🔍 RepoDoctor — Repository Health Report');
  console.log('='.repeat(50));

  // Overall score and grade
  console.log(`\n📊 Health Score: ${report.score}/100  (Grade: ${report.grade})`);

  // Issues (checks that failed)
  if (report.issues.length > 0) {
    console.log('\n❌ Issues Found:\n');
    report.issues.forEach(issue => {
      console.log(`  ${issue.severity.toUpperCase()}: ${issue.issue}`);
      if (issue.findings && issue.findings.length > 0) {
        issue.findings.forEach(finding => {
          const detail = finding.detail ? ` (${finding.detail})` : '';
          console.log(`    - ${finding.path}${detail}`);
        });
      }
      console.log(`    💡 ${issue.suggestion}\n`);
    });
  } else {
    console.log('\n✅ No issues found!\n');
  }

  // Checks that passed
  if (report.passed.length > 0) {
    console.log('✅ Passed Checks:');
    report.passed.forEach(check => {
      console.log(`  - ${check.issue}`);
    });
  }

  // Consolidated suggestion list
  if (report.suggestions.length > 0) {
    console.log('\n💡 Suggestions:');
    report.suggestions.forEach((suggestion, index) => {
      console.log(`  ${index + 1}. ${suggestion}`);
    });
  }

  console.log('\n' + '='.repeat(50) + '\n');
}

/**
 * Run a full repository analysis and print the report.
 * analyzeReadme is async (it may fetch from GitHub for remote repos),
 * so this function is async too.
 *
 * @param {string} folderPath - Absolute or relative path to the repository
 */
async function runAnalysis(folderPath) {
  try {
    console.log(`\n🔍 Scanning repository: ${folderPath}`);

    // Step 1: Resolve source — GitHub URL or local directory
    let scanResult;
    const githubInfo = parseGitHubUrl(folderPath);
    if (githubInfo) {
      console.log(`🌐 Fetching file tree from GitHub: ${githubInfo.owner}/${githubInfo.repo}`);
      scanResult = await downloadGitHubRepo(githubInfo.owner, githubInfo.repo);
    } else {
      scanResult = scanFolder(folderPath);
    }
    console.log(`📁 Found ${scanResult.files.length} files`);

    // Step 2: Run all analyzers concurrently where possible.
    //         analyzeReadme is async — await it explicitly.
    const [
      largeFiles,
      license,
      tests,
      readme,
      nodeModules,
      gitignore
    ] = await Promise.all([
      Promise.resolve(analyzeLargeFiles(scanResult)),
      Promise.resolve(analyzeLicense(scanResult)),
      Promise.resolve(analyzeTests(scanResult)),
      analyzeReadme(scanResult),          // async: reads file or fetches GitHub
      Promise.resolve(analyzeNodeModules(scanResult)),
      Promise.resolve(analyzeGitignore(scanResult))
    ]);

    const analyzerResults = [largeFiles, license, tests, readme, nodeModules, gitignore];

    // Step 3: Score
    const scoreResult = calculateHealthScore(analyzerResults);

    // Step 4: Format
    const report = formatReport(scoreResult, analyzerResults);

    // Step 5: Print
    printReport(report);

    // Exit 0 when healthy (score >= 70), 1 when issues need attention
    process.exit(report.score >= 70 ? 0 : 1);

  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    process.exit(2);
  }
}

/**
 * Parse CLI arguments and dispatch to runAnalysis.
 */
function main() {
  const args = process.argv.slice(2);

  // Show help when called with no arguments or with --help / -h
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('Usage: repodoctor scan [path]');
    console.log('       repodoctor scan .        (scan current directory)');
    console.log('');
    console.log('Options:');
    console.log('  -h, --help    Show this help message');
    process.exit(args.length === 0 ? 1 : 0);
  }

  if (args[0] !== 'scan') {
    console.error(`Unknown command: ${args[0]}`);
    console.error('Usage: repodoctor scan [path]');
    process.exit(1);
  }

  // Default to current directory when no path is provided
  const folderPath = args[1] || process.cwd();
  runAnalysis(folderPath);
}

// Run only when invoked directly (not when require()'d in tests)
if (require.main === module) {
  main();
}

module.exports = { runAnalysis, printReport };
