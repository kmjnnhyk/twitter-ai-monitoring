const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { scrapeTwitterAccounts } = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'playwright-twitter-scraper',
    timestamp: new Date().toISOString()
  });
});

// Main scraping endpoint
app.post('/scrape', async (req, res) => {
  try {
    const {
      accounts = [],
      hours = 24,
      includeRetweets = true
    } = req.body;

    console.log(`[Server] Scraping request received for ${accounts.length} accounts`);
    console.log(`[Server] Time range: ${hours} hours`);
    console.log(`[Server] Include retweets: ${includeRetweets}`);

    // Validate input
    if (!Array.isArray(accounts) || accounts.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'accounts array is required and must not be empty'
      });
    }

    // Start scraping
    const startTime = Date.now();
    const result = await scrapeTwitterAccounts(accounts, hours, includeRetweets);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`[Server] Scraping completed in ${duration}s`);
    console.log(`[Server] Total tweets collected: ${result.tweets.length}`);

    res.json({
      success: true,
      ...result,
      duration: `${duration}s`
    });

  } catch (error) {
    console.error('[Server] Scraping error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`[Server] Playwright scraper service running on port ${PORT}`);
  console.log(`[Server] Health check: http://localhost:${PORT}/health`);
  console.log(`[Server] Scrape endpoint: POST http://localhost:${PORT}/scrape`);
});
