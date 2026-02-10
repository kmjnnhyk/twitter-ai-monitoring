const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(__dirname, '../cookies/twitter-cookies.json');

/**
 * Save browser cookies to file
 */
async function saveCookies(context) {
  try {
    const cookies = await context.cookies();
    fs.writeFileSync(COOKIES_PATH, JSON.stringify(cookies, null, 2));
    console.log('[Auth] Cookies saved successfully');
  } catch (error) {
    console.error('[Auth] Failed to save cookies:', error);
  }
}

/**
 * Load cookies from file if they exist
 */
async function loadCookies(context) {
  try {
    if (fs.existsSync(COOKIES_PATH)) {
      const cookies = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf-8'));
      await context.addCookies(cookies);
      console.log('[Auth] Cookies loaded successfully');
      return true;
    } else {
      console.log('[Auth] No saved cookies found');
      return false;
    }
  } catch (error) {
    console.error('[Auth] Failed to load cookies:', error);
    return false;
  }
}

/**
 * Check if user is logged in to Twitter
 */
async function isLoggedIn(page) {
  try {
    await page.goto('https://twitter.com/home', { waitUntil: 'domcontentloaded', timeout: 15000 });

    // Wait a bit for the page to load
    await page.waitForTimeout(2000);

    // Check if we're on the login page or home page
    const url = page.url();
    const isLoginPage = url.includes('/login') || url.includes('/i/flow/login');

    if (isLoginPage) {
      console.log('[Auth] Not logged in - on login page');
      return false;
    }

    // Check for home timeline elements
    const hasTimeline = await page.locator('[data-testid="primaryColumn"]').count() > 0;

    if (hasTimeline) {
      console.log('[Auth] Logged in successfully');
      return true;
    }

    console.log('[Auth] Login status unclear');
    return false;
  } catch (error) {
    console.error('[Auth] Error checking login status:', error);
    return false;
  }
}

/**
 * Perform Twitter login
 */
async function loginToTwitter(page) {
  try {
    const username = process.env.TWITTER_USERNAME;
    const password = process.env.TWITTER_PASSWORD;

    if (!username || !password) {
      throw new Error('TWITTER_USERNAME and TWITTER_PASSWORD must be set in environment');
    }

    console.log('[Auth] Starting login process...');
    await page.goto('https://twitter.com/i/flow/login', { waitUntil: 'domcontentloaded' });

    // Wait for username input
    await page.waitForSelector('input[autocomplete="username"]', { timeout: 10000 });
    await page.fill('input[autocomplete="username"]', username);
    console.log('[Auth] Username entered');

    // Click next
    await page.click('button:has-text("Next")');

    // Wait for password input
    await page.waitForSelector('input[type="password"]', { timeout: 10000 });
    await page.fill('input[type="password"]', password);
    console.log('[Auth] Password entered');

    // Click login
    await page.click('button[data-testid="LoginForm_Login_Button"]');

    // Wait for navigation to home
    await page.waitForURL('**/home', { timeout: 15000 });
    console.log('[Auth] Login successful');

    return true;
  } catch (error) {
    console.error('[Auth] Login failed:', error);
    throw new Error(`Twitter login failed: ${error.message}`);
  }
}

module.exports = {
  saveCookies,
  loadCookies,
  isLoggedIn,
  loginToTwitter
};
