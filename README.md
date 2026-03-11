# RepoDoctor

A lightweight Node.js repository health analysis tool that scans local folders or GitHub repositories and generates comprehensive health reports.

![RepoDoctor Demo](https://via.placeholder.com/600x300/4CAF50/FFFFFF?text=RepoDoctor+Demo+GIF)

## Features

RepoDoctor quickly identifies common repository health issues:

- 🔍 **Large Files** - Detects files larger than 5MB
- 📄 **Missing License** - Checks for LICENSE file presence
- 🧪 **Missing Tests** - Identifies missing test directories
- 📖 **README Issues** - Validates README sections (Installation, Usage, License)
- 📦 **Committed Dependencies** - Detects accidentally committed `node_modules`

## Quick Start

### Installation

```bash
git clone <repository-url>
cd repodoctor
npm install
```

### Usage

#### CLI Mode
```bash
# Scan a local folder
node cli/cliRunner.js /path/to/your/repo

# Or use npm script (if added)
npm run scan /path/to/your/repo
```

#### Web Mode
```bash
# Start the web server
npm start

# Open http://localhost:3000
# Paste your repository path or GitHub URL
```

## Example Output

### CLI Output
```
🔍 RepoDoctor - Repository Health Analysis
📁 Scanning: /Users/user/my-project

📊 Health Score: 72/100 (Grade: C)

❌ Issues Found:
  • Large files detected (-10 points)
    - assets/video.mp4 (18MB)
  • Missing LICENSE file (-15 points)
  • README missing sections (-5 points)
    - Missing Installation section
    - Missing Usage section

✅ Passed Checks:
  • Tests directory exists
  • No committed node_modules

💡 Suggestions:
  • Add a LICENSE file. Use https://choosealicense.com
  • Move large files to cloud storage or Git LFS
  • Add Installation, Usage, and License sections to README.md

🏁 Scan completed in 0.234s
```

### Web Dashboard
The web interface provides:
- Clean input form for repository paths/URLs
- Real-time scan progress
- Visual health score display
- Detailed issue breakdown
- Actionable suggestions

## Health Score System

| Score Range | Grade | Description |
|-------------|-------|-------------|
| 90-100      | A     | Excellent repository health |
| 75-89       | B     | Good repository health |
| 60-74       | C     | Moderate repository health |
| 40-59       | D     | Poor repository health |
| 0-39        | F     | Critical repository issues |

## Issue Penalties

| Issue | Penalty |
|-------|---------|
| Large files detected | -10 |
| Missing LICENSE | -15 |
| Missing tests folder | -10 |
| README missing sections | -5 |
| node_modules committed | -20 |

## API Usage

### POST /api/scan

```bash
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"path": "/path/to/repository"}'
```

Response:
```json
{
  "score": 72,
  "grade": "C",
  "issues": [
    {
      "issue": "large-files",
      "severity": "warning",
      "passed": false,
      "findings": [
        {"path": "assets/video.mp4", "detail": "18MB"}
      ],
      "suggestion": "Move large files to Git LFS or cloud storage."
    }
  ],
  "passed": [...],
  "suggestions": [...]
}
```

## Architecture

RepoDoctor follows a modular architecture:

```
repodoctor/
├── core/           # File scanning functionality
├── analyzers/      # Individual health checks
├── scoring/        # Health score calculation
├── report/         # Result formatting
├── cli/            # Command-line interface
├── api/            # REST API endpoints
├── web/            # Web dashboard
└── utils/          # Shared utilities
```

## Development

### Running Tests
```bash
npm test
```

### Project Structure
- Each module is independent and follows defined data contracts
- All modules stay under 150 lines
- No frontend frameworks - uses vanilla HTML/CSS/JS
- Built for AI-assisted development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the ISC License - see the LICENSE file for details.

## Built With

- Node.js + Express (Backend)
- HTML + CSS + Vanilla JavaScript (Frontend)
- No external dependencies except Express

---

**RepoDoctor** - Keep your repositories healthy! 🏥
