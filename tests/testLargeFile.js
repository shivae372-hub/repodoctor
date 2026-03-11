/**
 * RepoDoctor - Large File Analyzer Tests
 * Unit tests for analyzers/largeFileAnalyzer.js
 */

const { analyzeLargeFiles } = require('../analyzers/largeFileAnalyzer');

// Simple test framework
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function test(name, testFn) {
  try {
    testFn();
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}: ${error.message}`);
    process.exit(1);
  }
}

// Test cases
test('analyzeLargeFiles handles null input', () => {
  const result = analyzeLargeFiles(null);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'error', 'Severity should be error for null input');
  assert(result.passed === false, 'Should be false for null input');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for null input');
  assert(typeof result.suggestion === 'string', 'Suggestion should be a string');
});

test('analyzeLargeFiles handles undefined input', () => {
  const result = analyzeLargeFiles(undefined);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'error', 'Severity should be error for undefined input');
  assert(result.passed === false, 'Should be false for undefined input');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for undefined input');
});

test('analyzeLargeFiles handles empty scanResult', () => {
  const result = analyzeLargeFiles({});
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'error', 'Severity should be error for empty object');
  assert(result.passed === false, 'Should be false for empty object');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for empty object');
});

test('analyzeLargeFiles handles missing files array', () => {
  const result = analyzeLargeFiles({ rootPath: '/test' });
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'error', 'Severity should be error for missing files');
  assert(result.passed === false, 'Should be false for missing files');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for missing files');
});

test('analyzeLargeFiles handles non-array files', () => {
  const result = analyzeLargeFiles({ files: 'not-an-array' });
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'error', 'Severity should be error for non-array files');
  assert(result.passed === false, 'Should be false for non-array files');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for non-array files');
});

test('analyzeLargeFiles passes with empty files array', () => {
  const scanResult = {
    rootPath: '/test',
    files: []
  };
  
  const result = analyzeLargeFiles(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'info', 'Severity should be info when no large files');
  assert(result.passed === true, 'Should be true for empty files array');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for empty files array');
  assert(result.suggestion === 'No large files detected.', 'Suggestion should indicate no large files');
});

test('analyzeLargeFiles passes with only small files', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'small.txt', size: 1024 },
      { path: 'medium.js', size: 1024 * 1024 }, // 1MB
      { path: 'large-but-ok.json', size: 4 * 1024 * 1024 } // 4MB
    ]
  };
  
  const result = analyzeLargeFiles(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'info', 'Severity should be info when no large files');
  assert(result.passed === true, 'Should be true for small files only');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for small files only');
  assert(result.suggestion === 'No large files detected.', 'Suggestion should indicate no large files');
});

test('analyzeLargeFiles detects single large file', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'small.txt', size: 1024 },
      { path: 'huge.mp4', size: 6 * 1024 * 1024 }, // 6MB
      { path: 'medium.js', size: 1024 * 1024 } // 1MB
    ]
  };
  
  const result = analyzeLargeFiles(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'warning', 'Severity should be warning when large files found');
  assert(result.passed === false, 'Should be false when large files found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 1, 'Should find exactly 1 large file');
  
  const finding = result.findings[0];
  assert(finding.path === 'huge.mp4', 'Should detect correct file path');
  assert(typeof finding.detail === 'string', 'Detail should be a string');
  assert(finding.detail.includes('6.0'), 'Detail should include formatted size');
  
  assert(result.suggestion === 'Move large files to Git LFS or cloud storage.', 'Should suggest moving large files');
});

test('analyzeLargeFiles detects multiple large files', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'small.txt', size: 1024 },
      { path: 'video1.mp4', size: 10 * 1024 * 1024 }, // 10MB
      { path: 'video2.avi', size: 15 * 1024 * 1024 }, // 15MB
      { path: 'archive.zip', size: 8 * 1024 * 1024 }, // 8MB
      { path: 'medium.js', size: 1024 * 1024 } // 1MB
    ]
  };
  
  const result = analyzeLargeFiles(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'warning', 'Severity should be warning when large files found');
  assert(result.passed === false, 'Should be false when large files found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 3, 'Should find exactly 3 large files');
  
  const filePaths = result.findings.map(f => f.path);
  assert(filePaths.includes('video1.mp4'), 'Should detect video1.mp4');
  assert(filePaths.includes('video2.avi'), 'Should detect video2.avi');
  assert(filePaths.includes('archive.zip'), 'Should detect archive.zip');
  
  // Check that all findings have formatted sizes
  result.findings.forEach(finding => {
    assert(typeof finding.detail === 'string', 'Detail should be a string');
    assert(finding.detail.includes('MB'), 'Detail should include MB unit');
  });
  
  assert(result.suggestion === 'Move large files to Git LFS or cloud storage.', 'Should suggest moving large files');
});

test('analyzeLargeFiles handles exactly 5MB threshold', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'exactly-5mb.bin', size: 5 * 1024 * 1024 }, // Exactly 5MB
      { path: 'just-over-5mb.bin', size: 5 * 1024 * 1024 + 1 } // Just over 5MB
    ]
  };
  
  const result = analyzeLargeFiles(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'large-files', 'Issue should be large-files');
  assert(result.severity === 'warning', 'Severity should be warning when large files found');
  assert(result.passed === false, 'Should be false when files over threshold');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 1, 'Should find exactly 1 large file (only the one over 5MB)');
  
  const finding = result.findings[0];
  assert(finding.path === 'just-over-5mb.bin', 'Should detect file over 5MB but not exactly 5MB');
});

console.log('All large file analyzer tests passed!');
