/**
 * OpenTwitter 6551 API client.
 * Fetches Twitter/X data for crypto tokens via the 6551 REST API.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('opentwitter');
const BASE_URL = 'https://ai.6551.io';

/**
 * Search tweets related to a token/keyword.
 * @param {string} token - API bearer token
 * @param {object} opts - search parameters
 * @param {string} [opts.keywords] - search keywords
 * @param {number} [opts.maxResults] - max results (default 20)
 * @param {string} [opts.product] - 'Top' or 'Latest' (default 'Top')
 * @param {number} [opts.minLikes] - min likes threshold
 * @returns {Promise<Array>} tweets
 */
export async function searchTweets(token, opts = {}) {
  if (!token) {
    log.warn('OPENTWITTER_TOKEN 未设置，使用模拟推文数据');
    return getStubTweets(opts.keywords || 'crypto');
  }

  const body = {
    keywords: opts.keywords || '',
    maxResults: opts.maxResults || 20,
    product: opts.product || 'Top',
  };
  if (opts.minLikes) body.minLikes = opts.minLikes;
  if (opts.hashtag) body.hashtag = opts.hashtag;

  try {
    const resp = await fetch(`${BASE_URL}/open/twitter_search`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    }

    const json = await resp.json();
    const tweets = json.data || [];
    log.info(`获取到 ${tweets.length} 条推文（关键词: ${opts.keywords || '全部'}）`);
    return tweets;
  } catch (err) {
    log.error('推文获取失败，使用模拟数据', err.message);
    return getStubTweets(opts.keywords || 'crypto');
  }
}

/**
 * Analyze tweets for sentiment and engagement.
 * @param {Array} tweets
 * @returns {object} { tweetCount, totalEngagement, avgEngagement, sentiment, hotKeywords }
 */
export function analyzeTweets(tweets) {
  if (!tweets.length) {
    return { tweetCount: 0, totalEngagement: 0, avgEngagement: 0, sentiment: 'neutral', hotKeywords: [] };
  }

  let totalEngagement = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  const keywords = new Map();

  for (const tweet of tweets) {
    const likes = tweet.favoriteCount || tweet.retweetCount || 0;
    const retweets = tweet.retweetCount || 0;
    const replies = tweet.replyCount || 0;
    const engagement = likes + retweets * 2 + replies;
    totalEngagement += engagement;

    // Simple sentiment from text
    const text = (tweet.text || '').toLowerCase();
    if (text.includes('bullish') || text.includes('moon') || text.includes('buy') || text.includes('pump')) {
      positiveCount++;
    }
    if (text.includes('bearish') || text.includes('dump') || text.includes('rug') || text.includes('scam')) {
      negativeCount++;
    }

    // Collect hashtags
    for (const tag of (tweet.hashtags || [])) {
      keywords.set(tag, (keywords.get(tag) || 0) + 1);
    }
  }

  const avgEngagement = Math.round(totalEngagement / tweets.length);
  let sentiment = 'neutral';
  if (positiveCount > negativeCount * 2) sentiment = 'positive';
  else if (negativeCount > positiveCount * 2) sentiment = 'negative';

  const hotKeywords = [...keywords.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => k);

  return {
    tweetCount: tweets.length,
    totalEngagement,
    avgEngagement,
    sentiment,
    hotKeywords,
  };
}

/** Stub tweets for when API is unavailable */
function getStubTweets(keyword) {
  return [
    {
      id: 'stub-tweet-1',
      text: `${keyword} is showing strong momentum 🚀 Multiple smart money wallets accumulating. #crypto #bullish`,
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      retweetCount: 150,
      favoriteCount: 420,
      replyCount: 35,
      userScreenName: 'crypto_analyst',
      hashtags: ['crypto', 'bullish'],
    },
    {
      id: 'stub-tweet-2',
      text: `Watching ${keyword} closely. Interesting on-chain activity but need more confirmation. DYOR.`,
      createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      retweetCount: 80,
      favoriteCount: 200,
      replyCount: 20,
      userScreenName: 'defi_trader',
      hashtags: ['crypto'],
    },
  ];
}
