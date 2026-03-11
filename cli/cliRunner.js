/**
 * RepoDoctor - CLI Runner
 * Command line interface for repository health analysis
 */

const { scanFolder } = require('../core/fileScanner');
const { analyzeLargeFiles } = require('../analyzers/largeFileAnalyzer');
const { analyzeLicense } = require('../analyzers/licenseAnalyzer');
const { analyzeTests } = require('../analyzers/testsAnalyzer');
const { analyzeReadme } = require('../analyzers/readmeAnalyzer');
const { analyzeNodeModules } = require('../analyzers/nodeModulesAnalyzer');
const { calculateHealthScore } = require('../scoring/healthScore');
const { formatReport } = require('../report/reportFormatter');

/**
 * Print formatted report to console
 * @param {Object} report - Formatted report from reportFormatter
 */
function printReport(report) {
  console.log('\n🔍 RepoDoctor - Repository Health Report');
  console.log('='.repeat(50));
  
  // Score and grade
  console.log(`\n📊 Health Score: ${report.score}/100 (${report.grade})`);
  
  // Issues found
  if (report.issues.length > 0) {
    console.log('\n❌ Issues Found:');
    report.issues.forEach(issue => {
      console.log(`\n  ${issue.severity.toUpperCase()}: ${issue.issue}`);
      if (issue.findings && issue.findings.length > 0) {
        issue.findings.forEach(finding => {
          console.log(`    - ${finding.path}${finding.detail ? ` (${finding.detail})` : ''}`);
        });
      }
      console.log(`    💡 ${issue.suggestion}`);
    });
  }
  
  // Passed checks
  if (report.passed.length > 0) {
    console.log('\n✅ Passed Checks:');
    report.passed.forEach(check => {
      console.log(`  - ${check.issue}`);
    });
  }
  
  // Summary suggestions
  if (report.suggestions.length > 0) {
    console.log('\n💡 Suggestions:');
    report.suggestions.forEach((suggestion, index) => {
      console.log(`  ${index + 1}. ${suggestion}`);
    });
  }
  
  console.log('\n' + '='.repeat(50));
}

/**
 * Run complete repository analysis
 * @param {string} folderPath - Path to repository folder
 */
function runAnalysis(folderPath) {
  try {
    console.log(`🔍 Scanning repository: ${folderPath}`);
    
    // Step 1: Scan files
    const scanResult = scanFolder(folderPath);
    console.log(`📁 Found ${scanResult.files.length} files`);
    
    // Step 2: Run all analyzers
    const analyzerResults = [
      analyzeLargeFiles(scanResult),
      analyzeLicense(scanResult),
      analyzeTests(scanResult),
      analyzeReadme(scanResult),
      analyzeNodeModules(scanResult)
    ];
    
    // Step 3: Calculate health score
    const scoreResult = calculateHealthScore(analyzerResults);
    
    // Step 4: Format report
    const report = formatReport(scoreResult, analyzerResults);
    
    // Step 5: Print report
    printReport(report);
    
    // Exit with appropriate code
    process.exit(report.score >= 70 ? 0 : 1);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(2);
  }
}

/**
 * Main CLI entry point
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: node cliRunner.js scan [repository-path]');
    console.log('Example: node cliRunner.js scan .');
    console.log('Example: node cliRunner.js scan ./my-project');
    process.exit(1);
  }
  
  if (args[0] !== 'scan') {
    console.log('Error: First argument must be "scan"');
    console.log('Usage: node cliRunner.js scan [repository-path]');
    process.exit(1);
  }
  
  const folderPath = args[1] || process.cwd();
  runAnalysis(folderPath);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runAnalysis,
  printReport
};
