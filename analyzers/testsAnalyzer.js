/**
 * RepoDoctor - Tests Analyzer
 * Detects missing tests directory in repository
 */

const path = require('path');

/**
 * Analyzes scan result for missing tests folder
 * @param {Object} scanResult - Output from fileScanner.js
 * @param {string} scanResult.rootPath - Root path of scanned repository
 * @param {Array} scanResult.files - Array of file objects with path and size
 * @returns {Object} Analyzer result following ARCHITECTURE.md contract
 */
function analyzeTests(scanResult) {
  if (!scanResult || !scanResult.files || !Array.isArray(scanResult.files)) {
    return {
      issue: 'missing-tests',
      severity: 'error',
      passed: false,
      findings: [],
      suggestion: 'Create a /tests folder and add basic tests.'
    };
  }

  // Check for common test directory names
  const testDirectories = scanResult.files
    .map(file => path.dirname(file.path))
    .filter((dir, index, arr) => arr.indexOf(dir) === index); // Remove duplicates

  const hasTestDir = testDirectories.some(dir => {
    const dirName = path.basename(dir).toLowerCase();
    return dirName === 'test' || 
           dirName === 'tests' || 
           dirName === '__tests__' ||
           dirName === 'spec';
  });

  const passed = hasTestDir;
  
  const findings = passed ? [] : [
    { path: '/tests', detail: 'No tests directory found' }
  ];

  return {
    issue: 'missing-tests',
    severity: passed ? 'info' : 'warning',
    passed,
    findings,
    suggestion: passed ? 'Tests directory found.' : 'Create a /tests folder and add basic tests.'
  };
}

module.exports = {
  analyzeTests
};
