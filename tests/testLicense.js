/**
 * RepoDoctor - License Analyzer Tests
 * Unit tests for analyzers/licenseAnalyzer.js
 */

const { analyzeLicense } = require('../analyzers/licenseAnalyzer');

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
test('analyzeLicense handles null input', () => {
  const result = analyzeLicense(null);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'error', 'Severity should be error for null input');
  assert(result.passed === false, 'Should be false for null input');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for null input');
  assert(typeof result.suggestion === 'string', 'Suggestion should be a string');
});

test('analyzeLicense handles undefined input', () => {
  const result = analyzeLicense(undefined);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'error', 'Severity should be error for undefined input');
  assert(result.passed === false, 'Should be false for undefined input');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for undefined input');
});

test('analyzeLicense handles empty scanResult', () => {
  const result = analyzeLicense({});
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'error', 'Severity should be error for empty object');
  assert(result.passed === false, 'Should be false for empty object');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for empty object');
});

test('analyzeLicense handles missing files array', () => {
  const result = analyzeLicense({ rootPath: '/test' });
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'error', 'Severity should be error for missing files');
  assert(result.passed === false, 'Should be false for missing files');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for missing files');
});

test('analyzeLicense handles non-array files', () => {
  const result = analyzeLicense({ files: 'not-an-array' });
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'error', 'Severity should be error for non-array files');
  assert(result.passed === false, 'Should be false for non-array files');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty for non-array files');
});

test('analyzeLicense fails when no license files present', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'package.json', size: 512 },
      { path: 'src/index.js', size: 2048 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'warning', 'Severity should be warning when no license found');
  assert(result.passed === false, 'Should be false when no license found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 1, 'Should have exactly 1 finding');
  
  const finding = result.findings[0];
  assert(finding.path === 'LICENSE', 'Finding path should be LICENSE');
  assert(finding.detail === 'No license file found', 'Finding detail should match expected');
  
  assert(result.suggestion === 'Add a LICENSE file. Use https://choosealicense.com', 'Should suggest adding license');
});

test('analyzeLicense passes with LICENSE file', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'LICENSE', size: 2048 },
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when license found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense passes with LICENSE.md file', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'LICENSE.md', size: 2048 },
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when LICENSE.md found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense passes with LICENSE.txt file', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'LICENSE.txt', size: 2048 },
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when LICENSE.txt found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense passes with license.mit file', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'license.mit', size: 2048 },
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when license.mit found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense is case insensitive', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'license', size: 2048 }, // lowercase
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when lowercase license found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense handles multiple license files', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'LICENSE', size: 2048 },
      { path: 'LICENSE.md', size: 2048 },
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'info', 'Severity should be info when license found');
  assert(result.passed === true, 'Should be true when multiple licenses found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 0, 'Findings should be empty when license found');
  assert(result.suggestion === 'License file found.', 'Suggestion should indicate license found');
});

test('analyzeLicense ignores non-license files with similar names', () => {
  const scanResult = {
    rootPath: '/test',
    files: [
      { path: 'README.md', size: 1024 },
      { path: 'LICENSE_BACKUP', size: 2048 }, // should not match
      { path: 'src/index.js', size: 1024 }
    ]
  };
  
  const result = analyzeLicense(scanResult);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.issue === 'missing-license', 'Issue should be missing-license');
  assert(result.severity === 'warning', 'Severity should be warning when no license found');
  assert(result.passed === false, 'Should be false when no matching license found');
  assert(Array.isArray(result.findings), 'Findings should be an array');
  assert(result.findings.length === 1, 'Should have exactly 1 finding');
  
  assert(result.suggestion === 'Add a LICENSE file. Use https://choosealicense.com', 'Should suggest adding license');
});

console.log('All license analyzer tests passed!');
