/**
 * RepoDoctor - node_modules Analyzer
 *
 * Detects whether node_modules has been accidentally committed to the
 * repository. This inflates repo size and exposes dependency internals
 * that should instead be restored with `npm install`.
 */

const { formatSize } = require('../utils/fileUtils');

/**
 * Analyzes scan result for committed node_modules.
 *
 * @param {Object} scanResult - Output from fileScanner.js
 * @param {string} scanResult.rootPath - Root path of scanned repository
 * @param {Array}  scanResult.files    - Array of { path, size } objects
 * @returns {Object} Analyzer result following the ARCHITECTURE.md contract
 */
function analyzeNodeModules(scanResult) {
  if (!scanResult || !Array.isArray(scanResult.files)) {
    return {
      issue: 'node-modules-committed',
      severity: 'error',
      passed: false,
      findings: [],
      suggestion: "Add node_modules to .gitignore and run 'git rm -r --cached node_modules'."
    };
  }

  const { files } = scanResult;

  // Collect every file whose path passes through a node_modules directory
  const nodeModulesFiles = files.filter(file =>
    file.path.startsWith('node_modules/') || file.path.includes('/node_modules/')
  );

  if (nodeModulesFiles.length === 0) {
    return {
      issue: 'node-modules-committed',
      severity: 'info',
      passed: true,
      findings: [],
      suggestion: 'No committed node_modules detected.'
    };
  }

  // Report total size and a capped sample of offending paths (avoids wall-of-text output)
  const MAX_SHOWN = 5;
  const totalSize = nodeModulesFiles.reduce((sum, f) => sum + f.size, 0);
  const sample = nodeModulesFiles.slice(0, MAX_SHOWN).map(f => ({
    path: f.path,
    detail: formatSize(f.size)
  }));

  if (nodeModulesFiles.length > MAX_SHOWN) {
    sample.push({
      path: `…and ${nodeModulesFiles.length - MAX_SHOWN} more files`,
      detail: `total: ${formatSize(totalSize)}`
    });
  }

  return {
    issue: 'node-modules-committed',
    severity: 'error',
    passed: false,
    findings: sample,
    suggestion: "Add node_modules to .gitignore and run 'git rm -r --cached node_modules' to remove from version control."
  };
}

module.exports = { analyzeNodeModules };
