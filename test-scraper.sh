#!/bin/bash

# Test script for Playwright scraper service
# Usage: ./test-scraper.sh

echo "🧪 Testing Playwright Scraper Service"
echo "======================================"

# Check if service is running
echo ""
echo "1. Checking health endpoint..."
curl -s http://localhost:3000/health | jq '.'

if [ $? -ne 0 ]; then
    echo "❌ Service is not running or not accessible"
    echo "Please start the service with: docker-compose up -d playwright-service"
    exit 1
fi

echo "✅ Service is healthy"

# Test scraping with a few accounts
echo ""
echo "2. Testing scraping (5 accounts)..."
echo "This will take a few minutes..."

curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "accounts": ["DarioAmodei", "karpathy", "sidbid", "AnthropicAI", "bunjavascript"],
    "hours": 24,
    "includeRetweets": true
  }' | jq '.'

echo ""
echo "✅ Test complete!"
echo ""
echo "Next steps:"
echo "- Check the output above for any errors"
echo "- If successful, you should see tweets collected"
echo "- Check logs with: docker-compose logs playwright-service"
