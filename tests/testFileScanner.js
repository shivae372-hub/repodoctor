/**
 * RepoDoctor - File Scanner Tests
 * Unit tests for core/fileScanner.js
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { scanFolder } = require('../core/fileScanner');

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

// Create temporary test directory
function createTestDir() {
  const testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'repodoctor-test-'));
  
  // Create test files
  fs.writeFileSync(path.join(testDir, 'file1.txt'), 'Hello World');
  fs.writeFileSync(path.join(testDir, 'file2.js'), 'console.log("test");');
  
  // Create subdirectory with files
  const subDir = path.join(testDir, 'subdir');
  fs.mkdirSync(subDir);
  fs.writeFileSync(path.join(subDir, 'nested.txt'), 'Nested content');
  
  // Create .git directory (should be skipped)
  const gitDir = path.join(testDir, '.git');
  fs.mkdirSync(gitDir);
  fs.writeFileSync(path.join(gitDir, 'config'), 'git config');
  
  return testDir;
}

// Clean up test directory
function cleanupTestDir(testDir) {
  fs.rmSync(testDir, { recursive: true, force: true });
}

// Test cases
test('scanFolder throws error for empty path', () => {
  try {
    scanFolder('');
    assert(false, 'Should throw error for empty path');
  } catch (error) {
    assert(error.message.includes('non-empty string'), error.message);
  }
});

test('scanFolder throws error for non-existent path', () => {
  try {
    scanFolder('/non/existent/path');
    assert(false, 'Should throw error for non-existent path');
  } catch (error) {
    assert(error.message.includes('does not exist'), error.message);
  }
});

test('scanFolder throws error for file path', () => {
  const testDir = createTestDir();
  const filePath = path.join(testDir, 'file1.txt');
  
  try {
    scanFolder(filePath);
    assert(false, 'Should throw error for file path');
  } catch (error) {
    assert(error.message.includes('not a directory'), error.message);
  } finally {
    cleanupTestDir(testDir);
  }
});

test('scanFolder returns correct structure', () => {
  const testDir = createTestDir();
  
  try {
    const result = scanFolder(testDir);
    
    assert(typeof result === 'object', 'Result should be an object');
    assert(typeof result.rootPath === 'string', 'rootPath should be a string');
    assert(Array.isArray(result.files), 'files should be an array');
    assert(result.rootPath === path.resolve(testDir), 'rootPath should match resolved path');
  } finally {
    cleanupTestDir(testDir);
  }
});

test('scanFolder finds all files except .git', () => {
  const testDir = createTestDir();
  
  try {
    const result = scanFolder(testDir);
    
    // Should find 3 files (file1.txt, file2.js, subdir/nested.txt)
    // but not .git/config
    assert(result.files.length === 3, `Expected 3 files, found ${result.files.length}`);
    
    const filePaths = result.files.map(f => f.path);
    assert(filePaths.includes('file1.txt'), 'Should find file1.txt');
    assert(filePaths.includes('file2.js'), 'Should find file2.js');
    assert(filePaths.includes('subdir/nested.txt'), 'Should find nested file');
    assert(!filePaths.includes('.git/config'), 'Should not find .git files');
    
    // Check file sizes
    result.files.forEach(file => {
      assert(typeof file.size === 'number', 'File size should be a number');
      assert(file.size > 0, 'File size should be greater than 0');
    });
  } finally {
    cleanupTestDir(testDir);
  }
});

test('scanFolder sorts files by path', () => {
  const testDir = createTestDir();
  
  try {
    const result = scanFolder(testDir);
    const filePaths = result.files.map(f => f.path);
    
    // Files should be sorted alphabetically
    const sortedPaths = [...filePaths].sort();
    assert(JSON.stringify(filePaths) === JSON.stringify(sortedPaths), 'Files should be sorted by path');
  } finally {
    cleanupTestDir(testDir);
  }
});

test('scanFolder uses forward slashes in paths', () => {
  const testDir = createTestDir();
  
  try {
    const result = scanFolder(testDir);
    
    result.files.forEach(file => {
      assert(!file.path.includes('\\'), 'Paths should use forward slashes');
    });
  } finally {
    cleanupTestDir(testDir);
  }
});

console.log('All file scanner tests passed!');
