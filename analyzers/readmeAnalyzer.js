/**
 * RepoDoctor - README Analyzer
 * Checks README files for required sections: Installation, Usage, License
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

/**
 * Fetch README content from GitHub raw URL
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<string|null>} - README content or null if not found
 */
function fetchGitHubReadme(owner, repo) {
  return new Promise((resolve, reject) => {
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/README.md`;
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => resolve(data));
      } else if (response.statusCode === 404) {
        resolve(null);
      } else {
        reject(new Error(`HTTP ${response.statusCode}`));
      }
    }).on('error', reject);
  });
}

/**
 * Analyze README for required sections
 * @param {Object} scanResult - Output from fileScanner
 * @returns {Promise<Object>} Analyzer result following data contract
 */
async function analyzeReadme(scanResult) {
  const { rootPath, files, isGithub, owner, repo } = scanResult;
  
  // Find README files at the repo root only (no directory separator in path).
  // Ignoring READMEs inside subdirectories prevents picking up docs from
  // third-party packages or nested projects.
  const readmeFiles = files.filter(file => {
    if (file.path.includes('/')) return false; // must be at root
    const fileName = file.path.toLowerCase();
    return fileName.startsWith('readme') && (fileName.endsWith('.md') || fileName.indexOf('.') === -1);
  });
  
  // No README found
  if (readmeFiles.length === 0) {
    return {
      issue: "readme-sections",
      severity: "error",
      passed: false,
      findings: [
        { path: "README", detail: "No README file found" }
      ],
      suggestion: "Create a README.md file with Installation, Usage, and License sections."
    };
  }
  
  // Check first README found
  const readmePath = path.join(rootPath, readmeFiles[0].path);
  const findings = [];
  let hasInstallation = false;
  let hasUsage = false;
  let hasLicense = false;
  let content = null;
  
  try {
    if (isGithub && owner && repo) {
      // CASE 2: GitHub scan - fetch from raw.githubusercontent.com
      content = await fetchGitHubReadme(owner, repo);
      if (content === null) {
        return {
          issue: "readme-sections",
          severity: "error",
          passed: false,
          findings: [
            { path: readmeFiles[0].path, detail: "Cannot read README file from GitHub" }
          ],
          suggestion: "Ensure README.md is readable and contains Installation, Usage, and License sections."
        };
      }
    } else {
      // CASE 1: Local path scan - read from disk
      content = fs.readFileSync(readmePath, 'utf8');
    }
    
    const lines = content.toLowerCase();
    
    // Check for required sections (case-insensitive)
    hasInstallation = /(^|\n)#*[\s]*installation|install|getting started/.test(lines);
    hasUsage = /(^|\n)#*[\s]*usage|how to use|example/.test(lines);
    hasLicense = /(^|\n)#*[\s]*license|mit|apache|gpl|bsd/.test(lines);
    
    // Collect missing sections
    if (!hasInstallation) {
      findings.push({ 
        path: readmeFiles[0].path, 
        detail: "Missing Installation section" 
      });
    }
    
    if (!hasUsage) {
      findings.push({ 
        path: readmeFiles[0].path, 
        detail: "Missing Usage section" 
      });
    }
    
    if (!hasLicense) {
      findings.push({ 
        path: readmeFiles[0].path, 
        detail: "Missing License section" 
      });
    }
    
  } catch (error) {
    return {
      issue: "readme-sections",
      severity: "error",
      passed: false,
      findings: [
        { path: readmeFiles[0].path, detail: "Cannot read README file" }
      ],
      suggestion: "Ensure README.md is readable and contains Installation, Usage, and License sections."
    };
  }
  
  // All sections present
  if (findings.length === 0) {
    return {
      issue: "readme-sections",
      severity: "info",
      passed: true,
      findings: [],
      suggestion: "README has all required sections."
    };
  }
  
  // Some sections missing
  return {
    issue: "readme-sections",
    severity: "warning",
    passed: false,
    findings,
    suggestion: "Add Installation, Usage, and License sections to README.md"
  };
}

module.exports = {
  analyzeReadme
};
