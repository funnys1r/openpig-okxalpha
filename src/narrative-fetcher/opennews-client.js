/**
 * OpenNews 6551 API client.
 * Fetches crypto news with AI ratings via the 6551 REST API.
 */
import { createLogger } from '../core/logger.js';

const log = createLogger('opennews');
const BASE_URL = 'https://ai.6551.io';

/**
 * Search news articles related to a token/coin.
 * @param {string} token - API bearer token
 * @param {object} opts - search parameters
 * @param {string} [opts.keyword] - search keyword
 * @param {string[]} [opts.coins] - coin symbols (e.g. ['BTC', 'ETH'])
 * @param {number} [opts.limit] - max results (default 10)
 * @returns {Promise<Array>} news articles
 */
export async function searchNews(token, opts = {}) {
  if (!token) {
    log.warn('OPENNEWS_TOKEN 未设置，使用模拟新闻数据');
    return getStubNews(opts.keyword || opts.coins?.[0] || 'crypto');
  }

  const body = {
    limit: opts.limit || 10,
    page: 1,
  };
  if (opts.keyword) body.q = opts.keyword;
  if (opts.coins?.length) body.coins = opts.coins;

  try {
    const resp = await fetch(`${BASE_URL}/open/news_search`, {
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
    const articles = json.data || [];
    log.info(`获取到 ${articles.length} 篇新闻（关键词: ${opts.keyword || opts.coins?.join(',') || '全部'}）`);
    return articles;
  } catch (err) {
    log.error('新闻获取失败，使用模拟数据', err.message);
    return getStubNews(opts.keyword || opts.coins?.[0] || 'crypto');
  }
}

/**
 * Extract structured info from news articles.
 * @param {Array} articles - raw news articles
 * @returns {object} { avgScore, signalCounts, topArticles }
 */
export function analyzeArticles(articles) {
  const rated = articles.filter(a => a.aiRating?.status === 'done');

  const avgScore = rated.length
    ? rated.reduce((sum, a) => sum + (a.aiRating?.score || 0), 0) / rated.length
    : 0;

  const signalCounts = { long: 0, short: 0, neutral: 0 };
  for (const a of rated) {
    const sig = a.aiRating?.signal || 'neutral';
    signalCounts[sig] = (signalCounts[sig] || 0) + 1;
  }

  return {
    total: articles.length,
    rated: rated.length,
    avgScore: Math.round(avgScore),
    signalCounts,
    topArticles: rated
      .sort((a, b) => (b.aiRating?.score || 0) - (a.aiRating?.score || 0))
      .slice(0, 3)
      .map(a => ({
        text: a.text?.slice(0, 100),
        score: a.aiRating?.score,
        signal: a.aiRating?.signal,
        summary: a.aiRating?.summary || a.aiRating?.enSummary,
      })),
  };
}

/** Stub news for when API is unavailable */
function getStubNews(keyword) {
  return [
    {
      id: 'stub-1',
      text: `${keyword} 项目近期获得多个机构关注，叙事持续升温。`,
      newsType: 'stub',
      engineType: 'news',
      aiRating: {
        score: 72,
        grade: 'B',
        signal: 'long',
        status: 'done',
        summary: `${keyword}近期市场表现活跃，多个聪明钱包参与买入。`,
      },
      ts: Date.now() - 30 * 60 * 1000,
    },
    {
      id: 'stub-2',
      text: `市场对 ${keyword} 的讨论度上升，但需注意短期过热风险。`,
      newsType: 'stub',
      engineType: 'news',
      aiRating: {
        score: 55,
        grade: 'C',
        signal: 'neutral',
        status: 'done',
        summary: `${keyword}关注度提升但存在波动风险。`,
      },
      ts: Date.now() - 60 * 60 * 1000,
    },
  ];
}
