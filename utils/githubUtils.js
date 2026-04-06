/**
 * RepoDoctor - GitHub Utilities
 *
 * Shared helpers for parsing GitHub URLs and fetching repo file trees
 * via the GitHub API. Used by both the CLI and the REST API controller.
 */

'use strict';

const axios = require('axios');

/**
 * Parse a GitHub repository URL and return its owner and repo name.
 *
 * Accepts:
 *   https://github.com/owner/repo
 *   https://github.com/owner/repo/
 *   https://github.com/owner/repo.git
 *
 * @param {string} url
 * @returns {{ owner: string, repo: string } | null}
 */
function parseGitHubUrl(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+?)(\.git)?\/?$/);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

/**
 * Fetch the full file tree of a public GitHub repository using the
 * Git Trees API (recursive=1).  Returns a scanResult-shaped object
 * so it is a drop-in replacement for fileScanner.scanFolder().
 *
 * @param {string} owner - GitHub username or organisation
 * @param {string} repo  - Repository name
 * @returns {Promise<{ rootPath: string, files: Array<{path,size}>, isGithub: boolean, owner: string, repo: string }>}
 */
async function downloadGitHubRepo(owner, repo) {
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;

  let response;
  try {
    response = await axios.get(apiUrl, {
      headers: { Accept: 'application/vnd.github.v3+json' }
    });
  } catch (err) {
    // Surface a clear message for common HTTP errors
    const status = err.response && err.response.status;
    if (status === 404) {
      throw new Error(`GitHub repository not found: ${owner}/${repo}`);
    }
    if (status === 403) {
      throw new Error('GitHub API rate limit exceeded. Wait a minute and try again, or set a GITHUB_TOKEN environment variable.');
    }
    throw new Error(`GitHub API error: ${err.message}`);
  }

  // The tree may be truncated for very large repos; warn but continue
  if (response.data.truncated) {
    console.warn('Warning: repository tree was truncated by the GitHub API (repo may be very large). Results may be incomplete.');
  }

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

module.exports = { parseGitHubUrl, downloadGitHubRepo };
