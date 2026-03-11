// RepoDoctor - Web UI JavaScript

class RepoDoctorApp {
    constructor() {
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Form elements
        this.scanForm = document.getElementById('scanForm');
        this.repoPathInput = document.getElementById('repoPath');
        this.scanBtn = document.getElementById('scanBtn');
        this.btnText = this.scanBtn.querySelector('.btn-text');
        this.btnLoading = this.scanBtn.querySelector('.btn-loading');

        // Results elements
        this.resultsSection = document.getElementById('resultsSection');
        this.errorSection = document.getElementById('errorSection');
        this.errorMessage = document.getElementById('errorMessage');
        this.retryBtn = document.getElementById('retryBtn');

        // Score elements
        this.scoreValue = document.getElementById('scoreValue');
        this.scoreGrade = document.getElementById('scoreGrade');

        // Tab elements
        this.tabButtons = document.querySelectorAll('.tab-btn');
        this.tabPanes = document.querySelectorAll('.tab-pane');
        this.issuesList = document.getElementById('issuesList');
        this.passedList = document.getElementById('passedList');
        this.suggestionsList = document.getElementById('suggestionsList');
    }

    bindEvents() {
        this.scanForm.addEventListener('submit', (e) => this.handleScanSubmit(e));
        this.retryBtn.addEventListener('click', () => this.handleRetry());
        
        // Tab switching
        this.tabButtons.forEach(button => {
            button.addEventListener('click', () => this.switchTab(button.dataset.tab));
        });
    }

    async handleScanSubmit(event) {
        event.preventDefault();
        
        const repoPath = this.repoPathInput.value.trim();
        if (!repoPath) {
            this.showError('Please enter a repository path or GitHub URL');
            return;
        }

        this.setLoadingState(true);
        this.hideResults();

        try {
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ path: repoPath })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            this.displayResults(result);

        } catch (error) {
            this.showError(error.message || 'Failed to analyze repository');
        } finally {
            this.setLoadingState(false);
        }
    }

    setLoadingState(isLoading) {
        this.scanBtn.disabled = isLoading;
        this.repoPathInput.disabled = isLoading;
        
        if (isLoading) {
            this.btnText.style.display = 'none';
            this.btnLoading.style.display = 'inline';
        } else {
            this.btnText.style.display = 'inline';
            this.btnLoading.style.display = 'none';
        }
    }

    displayResults(result) {
        // Display score - format: "85 / 100 — Grade B"
        const score = result.data?.score ?? result.score ?? '--';
        const grade = result.data?.grade ?? result.grade ?? '--';
        this.scoreValue.textContent = `${score} / 100 — Grade ${grade}`;
        this.scoreGrade.textContent = '';

        // Display issues
        this.issuesList.innerHTML = '';
        const issues = result.data?.issues ?? result.issues ?? [];
        if (issues.length > 0) {
            issues.forEach(issue => {
                const li = this.createIssueElement(issue);
                this.issuesList.appendChild(li);
            });
        } else {
            this.issuesList.innerHTML = '<li class="no-issues">No issues found! 🎉</li>';
        }

        // Display passed checks
        this.passedList.innerHTML = '';
        const passed = result.data?.passed ?? result.passed ?? [];
        if (passed.length > 0) {
            passed.forEach(check => {
                const li = this.createPassedElement(check);
                this.passedList.appendChild(li);
            });
        } else {
            this.passedList.innerHTML = '<li class="no-passed">No checks passed</li>';
        }

        // Display suggestions
        this.suggestionsList.innerHTML = '';
        const suggestions = result.data?.suggestions ?? result.suggestions ?? [];
        if (suggestions.length > 0) {
            suggestions.forEach(suggestion => {
                const li = document.createElement('li');
                li.textContent = suggestion;
                this.suggestionsList.appendChild(li);
            });
        } else {
            this.suggestionsList.innerHTML = '<li class="no-suggestions">No suggestions needed</li>';
        }

        // Show results section
        this.resultsSection.style.display = 'block';
        
        // Switch to issues tab by default
        this.switchTab('issues');
    }

    createIssueElement(issue) {
        const li = document.createElement('li');
        
        const issueHeader = document.createElement('div');
        issueHeader.className = 'issue-header';
        
        const issueTitle = document.createElement('strong');
        issueTitle.textContent = this.formatIssueTitle(issue.issue);
        issueHeader.appendChild(issueTitle);
        
        if (issue.severity) {
            const severityBadge = document.createElement('span');
            severityBadge.className = `severity-${issue.severity}`;
            severityBadge.textContent = issue.severity.toUpperCase();
            issueHeader.appendChild(severityBadge);
        }
        
        li.appendChild(issueHeader);

        if (issue.findings && issue.findings.length > 0) {
            const findingsList = document.createElement('ul');
            findingsList.className = 'findings-list';
            
            issue.findings.forEach(finding => {
                const findingLi = document.createElement('li');
                findingLi.textContent = `${finding.path}${finding.detail ? ` (${finding.detail})` : ''}`;
                findingsList.appendChild(findingLi);
            });
            
            li.appendChild(findingsList);
        }

        if (issue.suggestion) {
            const suggestion = document.createElement('div');
            suggestion.className = 'suggestion';
            suggestion.textContent = `💡 ${issue.suggestion}`;
            li.appendChild(suggestion);
        }

        return li;
    }

    createPassedElement(check) {
        const li = document.createElement('li');
        li.className = 'passed-check';
        
        const checkName = document.createElement('strong');
        checkName.textContent = this.formatIssueTitle(check.issue);
        li.appendChild(checkName);
        
        const status = document.createElement('span');
        status.className = 'passed-status';
        status.textContent = '✅ PASSED';
        li.appendChild(status);

        return li;
    }

    formatIssueTitle(issueId) {
        const titles = {
            'large-files': 'Large Files',
            'missing-license': 'Missing LICENSE',
            'missing-tests': 'Missing Tests',
            'readme-issues': 'README Issues',
            'node-modules': 'Node Modules Committed'
        };
        return titles[issueId] || issueId;
    }

    switchTab(tabName) {
        // Update button states
        this.tabButtons.forEach(button => {
            button.classList.remove('active');
            if (button.dataset.tab === tabName) {
                button.classList.add('active');
            }
        });

        // Update pane visibility
        this.tabPanes.forEach(pane => {
            pane.classList.remove('active');
            if (pane.id === `${tabName}-tab`) {
                pane.classList.add('active');
            }
        });
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
    }

    hideResults() {
        this.resultsSection.style.display = 'none';
        this.errorSection.style.display = 'none';
    }

    handleRetry() {
        this.hideResults();
        this.repoPathInput.focus();
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new RepoDoctorApp();
});
