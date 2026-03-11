/**
 * RepoDoctor Report Formatter
 * Formats analyzer results and health score into a clean report object
 */

const formatReport = (scoreResult, analyzerResults) => {
  const issues = [];
  const passed = [];
  const suggestions = [];

  // Separate issues and passed checks, collect suggestions
  analyzerResults.forEach(result => {
    if (result.passed) {
      passed.push({
        issue: result.issue,
        severity: result.severity
      });
    } else {
      issues.push({
        issue: result.issue,
        severity: result.severity,
        findings: result.findings,
        suggestion: result.suggestion
      });
      
      if (result.suggestion) {
        suggestions.push(result.suggestion);
      }
    }
  });

  // Sort issues by severity (error first, then warning)
  issues.sort((a, b) => {
    const severityOrder = { error: 0, warning: 1 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  // Sort passed checks by issue ID for consistency
  passed.sort((a, b) => a.issue.localeCompare(b.issue));

  return {
    score: scoreResult.score,
    grade: scoreResult.grade,
    issues: issues,
    passed: passed,
    suggestions: [...new Set(suggestions)] // Remove duplicates
  };
};

module.exports = {
  formatReport
};
