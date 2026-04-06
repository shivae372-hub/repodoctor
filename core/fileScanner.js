/**
 * RepoDoctor - File Scanner
 * Recursively scans a folder and returns file list with sizes
 */

const fs = require('fs');
const path = require('path');

/**
 * Scan a directory recursively and return file list with sizes
 * @param {string} folderPath - Path to the folder to scan
 * @returns {Object} Scan result with rootPath and files array
 */
function scanFolder(folderPath) {
  if (!folderPath || typeof folderPath !== 'string') {
    throw new Error('folderPath must be a non-empty string');
  }

  if (!fs.existsSync(folderPath)) {
    throw new Error(`Path does not exist: ${folderPath}`);
  }

  const resolvedPath = path.resolve(folderPath);
  
  if (!fs.statSync(resolvedPath).isDirectory()) {
    throw new Error(`Path is not a directory: ${resolvedPath}`);
  }

  const files = [];
  
  function scanRecursive(currentPath) {
    try {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const entryPath = path.join(currentPath, entry.name);
        const relativePath = path.relative(resolvedPath, entryPath);
        
        // Skip .git and node_modules — these are never part of the repo's
        // own source and would cause false positives in every analyzer.
        if (entry.name === '.git' || entry.name === 'node_modules') {
          continue;
        }
        
        if (entry.isFile()) {
          try {
            const stats = fs.statSync(entryPath);
            files.push({
              path: relativePath.replace(/\\/g, '/'), // Use forward slashes for consistency
              size: stats.size
            });
          } catch (statError) {
            // Skip files that can't be accessed (e.g., permission issues)
            continue;
          }
        } else if (entry.isDirectory()) {
          scanRecursive(entryPath);
        }
      }
    } catch (readError) {
      // Skip directories that can't be accessed
      return;
    }
  }
  
  scanRecursive(resolvedPath);
  
  return {
    rootPath: resolvedPath,
    files: files.sort((a, b) => a.path.localeCompare(b.path)) // Sort files by path for consistent output
  };
}

module.exports = {
  scanFolder
};
