/**
 * RepoDoctor - File Utilities
 * Shared helper functions for file operations
 */

/**
 * Format bytes into human-readable size string
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string (e.g., "4.2 MB", "1.5 KB", "256 B")
 */
function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  if (i === 0) return `${bytes} ${units[i]}`;
  
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${units[i]}`;
}

/**
 * Get file extension from file path
 * @param {string} filePath - Full file path or filename
 * @returns {string} File extension including dot (e.g., ".js", ".md") or empty string if no extension
 */
function getExtension(filePath) {
  if (!filePath || typeof filePath !== 'string') {
    return '';
  }
  
  const lastDotIndex = filePath.lastIndexOf('.');
  const lastSlashIndex = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
  
  // If no dot found, or dot is before last slash (like in folder names), return empty
  if (lastDotIndex === -1 || lastDotIndex < lastSlashIndex) {
    return '';
  }
  
  return filePath.substring(lastDotIndex);
}

module.exports = {
  formatSize,
  getExtension
};
