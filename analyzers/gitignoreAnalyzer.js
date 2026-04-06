/**
 * RepoDoctor - .gitignore Analyzer
 *
 * Checks whether the repository root contains a .gitignore file.
 * A missing .gitignore is a common source of accidental commits
 * (secrets, build artefacts, OS noise like .DS_Store).
 */

const path = require('path');

/**
 * Analyzes scan result for a missing .gitignore file.
 *
 * @param {Object} scanResult - Output from fileScanner.js
 * @param {string} scanResult.rootPath - Root path of the scanned repository
 * @param {Array}  scanResult.files    - Array of { path, size } objects
 * @returns {Object} Analyzer result following the ARCHITECTURE.md contract
 */
function analyzeGitignore(scanResult) {
  if (!scanResult || !Array.isArray(scanResult.files)) {
    // Defensive fallback — treat missing input as a failed check
    return {
      issue: 'missing-gitignore',
      severity: 'warning',
      passed: false,
      findings: [{ path: '.gitignore', detail: 'Unable to determine — scan result missing' }],
      suggestion: 'Add a .gitignore to prevent committing build artefacts and secrets.'
    };
  }

  // Only look at the repo root (no directory separator in the path)
  const hasGitignore = scanResult.files.some(file => {
    const basename = path.basename(file.path).toLowerCase();
    const isRoot = !file.path.includes('/');
    return isRoot && basename === '.gitignore';
  });

  if (hasGitignore) {
    return {
      issue: 'missing-gitignore',
      severity: 'info',
      passed: true,
      findings: [],
      suggestion: '.gitignore file found.'
    };
  }

  return {
    issue: 'missing-gitignore',
    severity: 'warning',
    passed: false,
    findings: [{ path: '.gitignore', detail: 'No .gitignore file found at repository root' }],
    suggestion: 'Add a .gitignore to prevent committing build artefacts and secrets.'
  };
}

module.exports = { analyzeGitignore };
