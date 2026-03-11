/**
 * RepoDoctor - API Scan Controller
 * Express controller for repository health analysis API endpoint
 */

const { scanFolder } = require('../core/fileScanner');
const axios = require('axios');
const { analyzeLargeFiles } = require('../analyzers/largeFileAnalyzer');
const { analyzeLicense } = require('../analyzers/licenseAnalyzer');
const { analyzeTests } = require('../analyzers/testsAnalyzer');
const { analyzeReadme } = require('../analyzers/readmeAnalyzer');
const { analyzeNodeModules } = require('../analyzers/nodeModulesAnalyzer');
const { calculateHealthScore } = require('../scoring/healthScore');
const { formatReport } = require('../report/reportFormatter');

/**
 * Download repository contents from GitHub API using recursive tree endpoint
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<Object>} - { rootPath, files } format per ARCHITECTURE.md
 */
async function downloadGitHubRepo(owner, repo) {
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  const response = await axios.get(apiUrl, {
    headers: { 'Accept': 'application/vnd.github.v3+json' }
  });
  
  // Filter for blobs only and map to required format
  const files = response.data.tree
    .filter(item => item.type === 'blob')
    .map(item => ({
      path: item.path,
      size: item.size || 0
    }));
  
  return {
    rootPath: `https://github.com/${owner}/${repo}`,
    files: files.sort((a, b) => a.path.localeCompare(b.path)),
    isGithub: true,
    owner,
    repo
  };
}

/**
 * Parse GitHub URL to extract owner and repo
 * @param {string} url - GitHub URL
 * @returns {Object|null} - { owner, repo } or null if not a valid GitHub URL
 */
function parseGitHubUrl(url) {
  const match = url.match(/^https:\/\/github\.com\/([^\/]+)\/([^\/]+)\/?$/);
  if (match) {
    return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }
  return null;
}

/**
 * Handle POST /api/scan requests
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
async function scanRepository(req, res) {
  try {
    // Validate request body
    const { path } = req.body;
    
    if (!path) {
      return res.status(400).json({
        error: 'Missing required field: path',
        message: 'Request body must include a "path" field with the repository path'
      });
    }
    
    if (typeof path !== 'string') {
      return res.status(400).json({
        error: 'Invalid path type',
        message: 'Path must be a string'
      });
    }
    
    // Step 1: Scan files (local or GitHub)
    let scanResult;
    
    const githubInfo = parseGitHubUrl(path);
    if (githubInfo) {
      scanResult = await downloadGitHubRepo(githubInfo.owner, githubInfo.repo);
    } else {
      scanResult = scanFolder(path);
    }
    
    // Step 2: Run all analyzers
    const analyzerResults = [
      analyzeLargeFiles(scanResult),
      analyzeLicense(scanResult),
      analyzeTests(scanResult),
      await analyzeReadme(scanResult),
      analyzeNodeModules(scanResult)
    ];
    
    // Step 3: Calculate health score
    const scoreResult = calculateHealthScore(analyzerResults);
    
    // Step 4: Format report
    const report = formatReport(scoreResult, analyzerResults);
    
    // Step 5: Return JSON response
    res.json({
      success: true,
      data: report,
      metadata: {
        scannedPath: path,
        filesCount: scanResult.files.length,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Scan error:', error);
    
    // Handle different types of errors
    if (error.code === 'ENOENT') {
      return res.status(404).json({
        error: 'Path not found',
        message: `The specified path does not exist: ${req.body?.path || 'unknown'}`
      });
    }
    
    if (error.code === 'EACCES') {
      return res.status(403).json({
        error: 'Permission denied',
        message: 'Unable to access the specified path due to permissions'
      });
    }
    
    // Generic error
    res.status(500).json({
      error: 'Internal server error',
      message: error.message || 'An unexpected error occurred during scanning'
    });
  }
}

/**
 * Handle GET /api/health for API health check
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
function healthCheck(req, res) {
  res.json({
    status: 'healthy',
    service: 'RepoDoctor API',
    version: '0.1.0',
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  scanRepository,
  healthCheck
};
