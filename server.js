/**
 * RepoDoctor - Main Express Server
 * Entry point for the web API and static file serving
 */

const express = require('express');
const path = require('path');
const { scanRepository, healthCheck } = require('./api/scanController');

// Create Express app
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.post('/api/scan', scanRepository);
app.get('/api/health', healthCheck);

// Serve static web files from /web directory
app.use(express.static(path.join(__dirname, 'web')));

// Catch-all handler for SPA routing (serves index.html for non-API routes)
app.use((req, res, next) => {
  // Don't intercept API routes
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      error: 'API endpoint not found',
      message: `Cannot ${req.method} ${req.path}`
    });
  }
  
  // For non-API routes, try to serve static files first, then fallback to index.html
  if (req.path === '/' || !req.path.includes('.')) {
    return res.sendFile(path.join(__dirname, 'web', 'index.html'));
  }
  
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: 'An unexpected error occurred on the server'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 RepoDoctor server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   POST /api/scan - Scan repository`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`🌐 Web UI available at http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = app;
