/**
 * RepoDoctor - License Analyzer
 * Detects missing LICENSE file in repository
 */

const fs = require('fs');
const path = require('path');

/**
 * Analyzes scan result for missing LICENSE file
 * @param {Object} scanResult - Output from fileScanner.js
 * @param {string} scanResult.rootPath - Root path of scanned repository
 * @param {Array} scanResult.files - Array of file objects with path and size
 * @returns {Object} Analyzer result following ARCHITECTURE.md contract
 */
function analyzeLicense(scanResult) {
  if (!scanResult || !scanResult.files || !Array.isArray(scanResult.files)) {
    return {
      issue: 'missing-license',
      severity: 'error',
      passed: false,
      findings: [],
      suggestion: 'Add a LICENSE file. Use https://choosealicense.com'
    };
  }

  // Check for LICENSE file (case-insensitive, various extensions)
  const licenseFiles = scanResult.files.filter(file => {
    const fileName = path.basename(file.path).toLowerCase();
    return fileName === 'license' || 
           fileName === 'license.md' || 
           fileName === 'license.txt' ||
           fileName.startsWith('license.');
  });

  const passed = licenseFiles.length > 0;
  
  const findings = passed ? [] : [
    { path: 'LICENSE', detail: 'No license file found' }
  ];

  return {
    issue: 'missing-license',
    severity: passed ? 'info' : 'warning',
    passed,
    findings,
    suggestion: passed ? 'License file found.' : 'Add a LICENSE file. Use https://choosealicense.com'
  };
}

module.exports = {
  analyzeLicense
};
