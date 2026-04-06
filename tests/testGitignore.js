/**
 * RepoDoctor - .gitignore Analyzer Tests
 * Unit tests for analyzers/gitignoreAnalyzer.js
 */

'use strict';

const { analyzeGitignore } = require('../analyzers/gitignoreAnalyzer');

// Minimal inline test framework (mirrors the style used by other test files)
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function test(name, fn) {
  try {
    fn();
    console.log(`✓ ${name}`);
  } catch (err) {
    console.error(`✗ ${name}: ${err.message}`);
    process.exit(1);
  }
}

// ─── Tests ────────────────────────────────────────────────────────────────────

test('analyzeGitignore handles null input gracefully', () => {
  const result = analyzeGitignore(null);
  assert(result.issue === 'missing-gitignore', 'Issue key must be missing-gitignore');
  assert(result.passed === false, 'Should not pass on null input');
});

test('analyzeGitignore handles missing files array', () => {
  const result = analyzeGitignore({ rootPath: '/some/path' });
  assert(result.passed === false, 'Should not pass when files array is absent');
});

test('analyzeGitignore fails when no .gitignore present', () => {
  const scanResult = {
    rootPath: '/repo',
    files: [
      { path: 'README.md', size: 100 },
      { path: 'package.json', size: 200 },
      { path: 'src/index.js', size: 500 }
    ]
  };
  const result = analyzeGitignore(scanResult);
  assert(result.passed === false, 'Should fail when .gitignore is absent');
  assert(result.severity === 'warning', 'Severity should be warning');
  assert(result.findings.length > 0, 'Should report a finding');
});

test('analyzeGitignore passes when .gitignore is at root', () => {
  const scanResult = {
    rootPath: '/repo',
    files: [
      { path: '.gitignore', size: 300 },
      { path: 'README.md', size: 100 }
    ]
  };
  const result = analyzeGitignore(scanResult);
  assert(result.passed === true, 'Should pass when .gitignore exists at root');
  assert(result.severity === 'info', 'Severity should be info on pass');
  assert(result.findings.length === 0, 'No findings when check passes');
});

test('analyzeGitignore ignores .gitignore in subdirectory', () => {
  // A .gitignore inside a subdirectory does NOT count as the repo-root file
  const scanResult = {
    rootPath: '/repo',
    files: [
      { path: 'subdir/.gitignore', size: 100 },
      { path: 'README.md', size: 200 }
    ]
  };
  const result = analyzeGitignore(scanResult);
  assert(result.passed === false, 'Should fail when .gitignore is only in a subdirectory');
});

test('analyzeGitignore result shape is correct on pass', () => {
  const scanResult = {
    rootPath: '/repo',
    files: [{ path: '.gitignore', size: 150 }]
  };
  const result = analyzeGitignore(scanResult);
  assert(typeof result.issue === 'string', 'issue must be a string');
  assert(typeof result.severity === 'string', 'severity must be a string');
  assert(typeof result.passed === 'boolean', 'passed must be a boolean');
  assert(Array.isArray(result.findings), 'findings must be an array');
  assert(typeof result.suggestion === 'string', 'suggestion must be a string');
});

test('analyzeGitignore result shape is correct on fail', () => {
  const scanResult = { rootPath: '/repo', files: [] };
  const result = analyzeGitignore(scanResult);
  assert(typeof result.issue === 'string', 'issue must be a string');
  assert(typeof result.severity === 'string', 'severity must be a string');
  assert(typeof result.passed === 'boolean', 'passed must be a boolean');
  assert(Array.isArray(result.findings), 'findings must be an array');
  assert(typeof result.suggestion === 'string', 'suggestion must be a string');
});

console.log('All .gitignore analyzer tests passed!');
