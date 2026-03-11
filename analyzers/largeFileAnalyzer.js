/**
 * RepoDoctor - Large File Analyzer
 * Detects files larger than 5MB and reports them
 */

const { formatSize } = require('../utils/fileUtils');

const LARGE_FILE_THRESHOLD = 5 * 1024 * 1024; // 5MB in bytes

/**
 * Analyzes scan result for large files (>5MB)
 * @param {Object} scanResult - Output from fileScanner.js
 * @param {string} scanResult.rootPath - Root path of scanned repository
 * @param {Array} scanResult.files - Array of file objects with path and size
 * @returns {Object} Analyzer result following ARCHITECTURE.md contract
 */
function analyzeLargeFiles(scanResult) {
  if (!scanResult || !scanResult.files || !Array.isArray(scanResult.files)) {
    return {
      issue: 'large-files',
      severity: 'error',
      passed: false,
      findings: [],
      suggestion: 'Move large files to Git LFS or cloud storage.'
    };
  }

  const largeFiles = scanResult.files
    .filter(file => file.size > LARGE_FILE_THRESHOLD)
    .map(file => ({
      path: file.path,
      detail: formatSize(file.size)
    }));

  const passed = largeFiles.length === 0;

  return {
    issue: 'large-files',
    severity: passed ? 'info' : 'warning',
    passed,
    findings: largeFiles,
    suggestion: passed ? 'No large files detected.' : 'Move large files to Git LFS or cloud storage.'
  };
}

module.exports = {
  analyzeLargeFiles
};
