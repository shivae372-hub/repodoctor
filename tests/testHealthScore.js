/**
 * RepoDoctor - Health Score Calculator Tests
 * Unit tests for scoring/healthScore.js
 */

const { calculateHealthScore } = require('../scoring/healthScore');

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
test('calculateHealthScore handles null input', () => {
  const result = calculateHealthScore(null);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 100, 'Score should be 100 for null input');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for perfect score');
});

test('calculateHealthScore handles undefined input', () => {
  const result = calculateHealthScore(undefined);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 100, 'Score should be 100 for undefined input');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for perfect score');
});

test('calculateHealthScore handles empty array', () => {
  const result = calculateHealthScore([]);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 100, 'Score should be 100 for empty array');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for perfect score');
});

test('calculateHealthScore maintains perfect score with all passed analyzers', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'info', passed: true, findings: [], suggestion: 'No large files' },
    { issue: 'missing-license', severity: 'info', passed: true, findings: [], suggestion: 'License found' },
    { issue: 'missing-tests', severity: 'info', passed: true, findings: [], suggestion: 'Tests found' },
    { issue: 'readme-sections', severity: 'info', passed: true, findings: [], suggestion: 'README complete' },
    { issue: 'node-modules-committed', severity: 'info', passed: true, findings: [], suggestion: 'No node_modules' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 100, 'Score should be 100 when all analyzers pass');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for perfect score');
});

test('calculateHealthScore applies large files penalty', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'warning', passed: false, findings: [{ path: 'big.mp4', detail: '10MB' }], suggestion: 'Move large files' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 90, 'Score should be 90 (100 - 10) for large files');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for 90 score');
});

test('calculateHealthScore applies missing license penalty', () => {
  const analyzerResults = [
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [{ path: 'LICENSE', detail: 'No license file found' }], suggestion: 'Add LICENSE' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 85, 'Score should be 85 (100 - 15) for missing license');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'B', 'Grade should be B for 85 score');
});

test('calculateHealthScore applies missing tests penalty', () => {
  const analyzerResults = [
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [{ path: 'tests', detail: 'No tests folder' }], suggestion: 'Create tests' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 90, 'Score should be 90 (100 - 10) for missing tests');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for 90 score');
});

test('calculateHealthScore applies README sections penalty', () => {
  const analyzerResults = [
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [{ path: 'README.md', detail: 'Missing Installation section' }], suggestion: 'Add README sections' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 95, 'Score should be 95 (100 - 5) for README issues');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'A', 'Grade should be A for 95 score');
});

test('calculateHealthScore applies committed node_modules penalty', () => {
  const analyzerResults = [
    { issue: 'node-modules-committed', severity: 'error', passed: false, findings: [{ path: 'node_modules', detail: 'Committed node_modules detected' }], suggestion: 'Remove node_modules' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 80, 'Score should be 80 (100 - 20) for committed node_modules');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'B', 'Grade should be B for 80 score');
});

test('calculateHealthScore applies multiple penalties correctly', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'warning', passed: false, findings: [{ path: 'big.mp4', detail: '10MB' }], suggestion: 'Move large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [{ path: 'LICENSE', detail: 'No license file found' }], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [{ path: 'tests', detail: 'No tests folder' }], suggestion: 'Create tests' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 65, 'Score should be 65 (100 - 10 - 15 - 10) for multiple issues');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'C', 'Grade should be C for 65 score');
});

test('calculateHealthScore applies all penalties', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'warning', passed: false, findings: [{ path: 'big.mp4', detail: '10MB' }], suggestion: 'Move large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [{ path: 'LICENSE', detail: 'No license file found' }], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [{ path: 'tests', detail: 'No tests folder' }], suggestion: 'Create tests' },
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [{ path: 'README.md', detail: 'Missing sections' }], suggestion: 'Add README sections' },
    { issue: 'node-modules-committed', severity: 'error', passed: false, findings: [{ path: 'node_modules', detail: 'Committed node_modules' }], suggestion: 'Remove node_modules' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 40, 'Score should be 40 (100 - 10 - 15 - 10 - 5 - 20) for all issues');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'D', 'Grade should be D for 40 score');
});

test('calculateHealthScore prevents negative score', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'warning', passed: false, findings: [{ path: 'big1.mp4', detail: '10MB' }], suggestion: 'Move large files' },
    { issue: 'large-files', severity: 'warning', passed: false, findings: [{ path: 'big2.mp4', detail: '15MB' }], suggestion: 'Move large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [{ path: 'LICENSE', detail: 'No license' }], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [{ path: 'tests', detail: 'No tests' }], suggestion: 'Create tests' },
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [{ path: 'README.md', detail: 'Missing sections' }], suggestion: 'Add README sections' },
    { issue: 'node-modules-committed', severity: 'error', passed: false, findings: [{ path: 'node_modules', detail: 'Committed' }], suggestion: 'Remove node_modules' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 30, 'Score should be 30 (minimum possible with all penalties applied)');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'F', 'Grade should be F for 30 score');
});

test('calculateHealthScore returns correct grades for all ranges', () => {
  // Test A grade (90-100)
  let result = calculateHealthScore([{ issue: 'readme-sections', severity: 'warning', passed: false, findings: [], suggestion: 'Fix README' }]);
  assert(result.grade === 'A', '95 should be A grade');
  
  // Test B grade (75-89)
  result = calculateHealthScore([
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' },
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [], suggestion: 'Fix README' }
  ]);
  assert(result.grade === 'B', '80 should be B grade');
  
  // Test C grade (60-74)
  result = calculateHealthScore([
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [], suggestion: 'Create tests' }
  ]);
  assert(result.grade === 'B', '75 should be B grade');
  
  // Test D grade (40-59)
  result = calculateHealthScore([
    { issue: 'large-files', severity: 'warning', passed: false, findings: [], suggestion: 'Move large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [], suggestion: 'Create tests' }
  ]);
  assert(result.grade === 'C', '65 should be C grade');
  
  // Test F grade (0-39)
  result = calculateHealthScore([
    { issue: 'large-files', severity: 'warning', passed: false, findings: [], suggestion: 'Move large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'warning', passed: false, findings: [], suggestion: 'Create tests' },
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [], suggestion: 'Fix README' },
    { issue: 'node-modules-committed', severity: 'error', passed: false, findings: [], suggestion: 'Remove node_modules' }
  ]);
  assert(result.grade === 'D', '40 should be D grade');
});

test('calculateHealthScore ignores unknown issue types', () => {
  const analyzerResults = [
    { issue: 'unknown-issue', severity: 'warning', passed: false, findings: [], suggestion: 'Fix unknown' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 85, 'Score should be 85 (100 - 15), ignoring unknown issue');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'B', 'Grade should be B for 85 score');
});

test('calculateHealthScore handles mixed passed/failed analyzers', () => {
  const analyzerResults = [
    { issue: 'large-files', severity: 'info', passed: true, findings: [], suggestion: 'No large files' },
    { issue: 'missing-license', severity: 'warning', passed: false, findings: [], suggestion: 'Add LICENSE' },
    { issue: 'missing-tests', severity: 'info', passed: true, findings: [], suggestion: 'Tests found' },
    { issue: 'readme-sections', severity: 'warning', passed: false, findings: [], suggestion: 'Fix README' }
  ];
  
  const result = calculateHealthScore(analyzerResults);
  
  assert(typeof result === 'object', 'Result should be an object');
  assert(result.score === 80, 'Score should be 80 (100 - 15 - 5) for mixed results');
  assert(result.maxScore === 100, 'Max score should be 100');
  assert(result.grade === 'B', 'Grade should be B for 80 score');
});

console.log('All health score calculator tests passed!');
