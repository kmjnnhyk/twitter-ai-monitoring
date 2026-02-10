const { chromium } = require('playwright');
const { saveCookies, loadCookies, isLoggedIn, loginToTwitter } = require('./auth');

/**
 * Main scraping function
 */
async function scrapeTwitterAccounts(accounts, hours = 24, includeRetweets = true) {
  const browser = await chromium.launch({
    headless: process.env.HEADLESS !== 'false',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });

  const page = await context.newPage();

  try {
    // Load cookies if available
    const hasCookies = await loadCookies(context);

    // Check if logged in
    const loggedIn = await isLoggedIn(page);

    // Login if needed
    if (!loggedIn) {
      console.log('[Scraper] Login required, attempting to login...');
      await loginToTwitter(page);
      await saveCookies(context);
    }

    // Scrape tweets from each account
    const allTweets = [];
    const accountsProcessed = [];
    const accountsFailed = [];

    const cutoffTime = Date.now() - (hours * 60 * 60 * 1000);

    for (const account of accounts) {
      try {
        console.log(`[Scraper] Scraping @${account}...`);
        const tweets = await scrapeUserTimeline(page, account, cutoffTime, includeRetweets);
        allTweets.push(...tweets);
        accountsProcessed.push(account);
        console.log(`[Scraper] Collected ${tweets.length} tweets from @${account}`);

        // Small delay between accounts to avoid rate limiting
        await page.waitForTimeout(1000 + Math.random() * 1000);
      } catch (error) {
        console.error(`[Scraper] Failed to scrape @${account}:`, error.message);
        accountsFailed.push({ account, error: error.message });
      }
    }

    // Sort by timestamp (newest first)
    allTweets.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return {
      tweets: allTweets,
      totalCount: allTweets.length,
      accountsProcessed: accountsProcessed.length,
      accountsFailed: accountsFailed.length,
      failedAccounts: accountsFailed
    };

  } finally {
    await browser.close();
  }
}

/**
 * Scrape tweets from a single user's timeline
 */
async function scrapeUserTimeline(page, username, cutoffTime, includeRetweets) {
  const url = `https://twitter.com/${username}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

  // Wait for timeline to load
  await page.waitForTimeout(2000);

  const tweets = [];
  let scrollAttempts = 0;
  const maxScrollAttempts = 5;
  let previousHeight = 0;

  while (scrollAttempts < maxScrollAttempts) {
    // Extract tweets from current viewport
    const newTweets = await extractTweetsFromPage(page, username, cutoffTime, includeRetweets);

    // Add new tweets (avoid duplicates)
    for (const tweet of newTweets) {
      if (!tweets.find(t => t.id === tweet.id)) {
        tweets.push(tweet);
      }
    }

    // Check if we've collected enough recent tweets
    const oldestTweet = tweets[tweets.length - 1];
    if (oldestTweet && new Date(oldestTweet.timestamp).getTime() < cutoffTime) {
      console.log(`[Scraper] Reached tweets older than ${cutoffTime}, stopping`);
      break;
    }

    // Scroll down
    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 2));
    await page.waitForTimeout(1000 + Math.random() * 1000);

    // Check if we've reached the bottom
    const currentHeight = await page.evaluate(() => document.body.scrollHeight);
    if (currentHeight === previousHeight) {
      scrollAttempts++;
    } else {
      scrollAttempts = 0;
      previousHeight = currentHeight;
    }
  }

  // Filter out tweets older than cutoff
  return tweets.filter(tweet => new Date(tweet.timestamp).getTime() >= cutoffTime);
}

/**
 * Extract tweet data from the current page
 */
async function extractTweetsFromPage(page, username, cutoffTime, includeRetweets) {
  const tweets = await page.evaluate(({ username, includeRetweets }) => {
    const articles = document.querySelectorAll('article[data-testid="tweet"]');
    const results = [];

    articles.forEach(article => {
      try {
        // Get tweet link
        const timeElement = article.querySelector('time');
        if (!timeElement) return;

        const timestamp = timeElement.getAttribute('datetime');
        const linkElement = timeElement.closest('a');
        if (!linkElement) return;

        const tweetUrl = linkElement.href;
        const tweetId = tweetUrl.split('/status/')[1]?.split('?')[0];
        if (!tweetId) return;

        // Get tweet text
        const tweetTextElement = article.querySelector('[data-testid="tweetText"]');
        const text = tweetTextElement ? tweetTextElement.innerText : '';

        // Check if it's a retweet
        const isRetweet = article.querySelector('[data-testid="socialContext"]')?.innerText.includes('retweeted') || false;

        // Skip retweets if not included
        if (isRetweet && !includeRetweets) return;

        // Get author info
        const authorElement = article.querySelector('[data-testid="User-Name"]');
        const authorName = authorElement ? authorElement.innerText.split('\n')[0] : username;

        // Get engagement metrics
        const replyCount = article.querySelector('[data-testid="reply"]')?.getAttribute('aria-label')?.match(/\\d+/)?.[0] || '0';
        const retweetCount = article.querySelector('[data-testid="retweet"]')?.getAttribute('aria-label')?.match(/\\d+/)?.[0] || '0';
        const likeCount = article.querySelector('[data-testid="like"]')?.getAttribute('aria-label')?.match(/\\d+/)?.[0] || '0';

        results.push({
          id: tweetId,
          author: authorName,
          username: username,
          text: text,
          url: tweetUrl,
          timestamp: timestamp,
          isRetweet: isRetweet,
          replies: parseInt(replyCount),
          retweets: parseInt(retweetCount),
          likes: parseInt(likeCount)
        });
      } catch (error) {
        console.error('Error extracting tweet:', error);
      }
    });

    return results;
  }, { username, includeRetweets });

  return tweets;
}

module.exports = {
  scrapeTwitterAccounts
};
