/**
 * RepoDoctor - Health Score Calculator
 * 
 * Calculates repository health score from analyzer results
 * Follows penalty system defined in PROJECT_PLAN.md
 */

/**
 * Calculate health score from analyzer results
 * @param {Array} analyzerResults - Array of analyzer result objects
 * @returns {Object} Health score object with score, maxScore, and grade
 */
function calculateHealthScore(analyzerResults) {
  // Handle null/undefined input
  if (!analyzerResults || !Array.isArray(analyzerResults)) {
    return {
      score: 100,
      maxScore: 100,
      grade: 'A'
    };
  }
  
  // Start with perfect score
  let score = 100;
  
  // Define penalties for each issue type
  const penalties = {
    'large-files': 10,
    'missing-license': 15,
    'missing-tests': 10,
    'readme-sections': 5,
    'committed-node-modules': 20
  };
  
  // Apply penalties for failed analyzers
  analyzerResults.forEach(result => {
    if (!result.passed && penalties[result.issue]) {
      score -= penalties[result.issue];
    }
  });
  
  // Ensure score doesn't go below 0
  score = Math.max(0, score);
  
  // Calculate grade based on score
  let grade;
  if (score >= 90) {
    grade = 'A';
  } else if (score >= 75) {
    grade = 'B';
  } else if (score >= 60) {
    grade = 'C';
  } else if (score >= 40) {
    grade = 'D';
  } else {
    grade = 'F';
  }
  
  return {
    score: score,
    maxScore: 100,
    grade: grade
  };
}

module.exports = {
  calculateHealthScore
};
