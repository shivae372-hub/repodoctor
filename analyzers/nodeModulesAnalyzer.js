const path = require('path');

/**
 * Detects if node_modules folder is committed to the repository
 * @param {Object} scanResult - Result from fileScanner
 * @param {string} scanResult.rootPath - Root path of scanned repository
 * @param {Array} scanResult.files - Array of file objects with path and size
 * @returns {Object} Analyzer result following ARCHITECTURE.md contract
 */
function analyzeNodeModules(scanResult) {
  const { files } = scanResult;
  
  // Look for any file/folder that contains node_modules in its path
  const nodeModulesEntries = files.filter(file => 
    file.path.includes('node_modules') || file.path.startsWith('node_modules')
  );
  
  // If we find any node_modules entries, this is a problem
  const hasCommittedNodeModules = nodeModulesEntries.length > 0;
  
  if (hasCommittedNodeModules) {
    // Calculate total size of committed node_modules
    const totalSize = nodeModulesEntries.reduce((sum, entry) => sum + entry.size, 0);
    
    return {
      issue: "node-modules-committed",
      severity: "error",
      passed: false,
      findings: nodeModulesEntries.map(entry => ({
        path: entry.path,
        detail: `${Math.round(entry.size / 1024 / 1024 * 100) / 100}MB`
      })),
      suggestion: "Add node_modules to .gitignore and run 'git rm -r --cached node_modules' to remove from version control."
    };
  }
  
  // No node_modules found - this is good
  return {
    issue: "node-modules-committed",
    severity: "error",
    passed: true,
    findings: [],
    suggestion: ""
  };
}

module.exports = { analyzeNodeModules };
