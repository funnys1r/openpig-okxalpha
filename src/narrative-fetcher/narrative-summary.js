/**
 * Narrative summary builder.
 * Combines news and Twitter data into a structured NarrativeContext.
 */
import { createNarrativeContext } from '../core/types.js';
import { createLogger } from '../core/logger.js';
import { searchNews, analyzeArticles } from './opennews-client.js';
import { searchTweets, analyzeTweets } from './opentwitter-client.js';

const log = createLogger('narrative');

// Common crypto narrative tag patterns
const TAG_PATTERNS = {
  'AI':    /\b(ai|artificial intelligence|gpt|llm|machine learning)\b/i,
  'Meme':  /\b(meme|doge|pepe|shib|bonk|cat|frog)\b/i,
  'DeFi':  /\b(defi|dex|amm|lending|yield|swap|liquidity)\b/i,
  'L2':    /\b(l2|layer.?2|rollup|zk|optimism|arbitrum|base)\b/i,
  'RWA':   /\b(rwa|real.?world|tokeniz|asset.?backed)\b/i,
  'Infra': /\b(infra|infrastructure|oracle|bridge|cross.?chain)\b/i,
  'Gaming':/\b(game|gaming|gamefi|play.?to.?earn|metaverse)\b/i,
  'NFT':   /\b(nft|collectible|pfp|ordinal)\b/i,
};

/**
 * Fetch and summarize narrative context for a token.
 * @param {string} tokenSymbol - token symbol (e.g. 'DEMO')
 * @param {object} tokens - { opennewsToken, twitterToken }
 * @returns {Promise<object>} NarrativeContext
 */
export async function fetchNarrative(tokenSymbol, tokens) {
  log.info(`正在分析 ${tokenSymbol} 的叙事和舆情...`);

  // Fetch news and tweets in parallel
  const [newsArticles, tweets] = await Promise.all([
    searchNews(tokens.opennewsToken, {
      keyword: tokenSymbol,
      coins: [tokenSymbol.toUpperCase()],
      limit: 20,
    }),
    searchTweets(tokens.twitterToken, {
      keywords: tokenSymbol,
      maxResults: 20,
      product: 'Top',
    }),
  ]);

  // Analyze data
  const newsAnalysis = analyzeArticles(newsArticles);
  const tweetAnalysis = analyzeTweets(tweets);

  // Extract narrative tags from combined text
  const allText = [
    ...newsArticles.map(a => a.text || ''),
    ...tweets.map(t => t.text || ''),
  ].join(' ');
  const tags = extractTags(allText);

  // Compute heat level (0-100)
  const heatLevel = computeHeatLevel(newsAnalysis, tweetAnalysis);

  // Build positive and caution signals
  const { positiveSignals, cautionSignals } = buildSignals(
    newsAnalysis,
    tweetAnalysis,
    heatLevel
  );

  // Determine overall sentiment
  const sentiment = determineSentiment(newsAnalysis, tweetAnalysis);

  // Build Chinese summary
  const summaryCn = buildChineseSummary(tokenSymbol, newsAnalysis, tweetAnalysis, heatLevel, sentiment);

  const ctx = createNarrativeContext({
    token: tokenSymbol,
    narrativeTags: tags,
    positiveSignals,
    cautionSignals,
    heatLevel,
    newsCoverage: newsAnalysis.total,
    tweetCount: tweetAnalysis.tweetCount,
    avgAiScore: newsAnalysis.avgScore,
    sentiment,
    summaryCn,
  });

  log.info(`叙事分析完成: 热度=${heatLevel}, 情绪=${sentiment}, 标签=${tags.join(',')}`);
  return ctx;
}

function extractTags(text) {
  const found = [];
  for (const [tag, pattern] of Object.entries(TAG_PATTERNS)) {
    if (pattern.test(text)) found.push(tag);
  }
  return found.length ? found : ['其他'];
}

function computeHeatLevel(news, tweets) {
  let heat = 0;

  // News contribution (max 40)
  heat += Math.min(news.total * 4, 20);
  heat += Math.min(news.avgScore * 0.2, 20);

  // Twitter contribution (max 40)
  heat += Math.min(tweets.tweetCount * 2, 20);
  heat += Math.min(tweets.avgEngagement / 100, 20);

  // Bullish signal bonus (max 20)
  const longRatio = news.signalCounts.long / Math.max(news.rated, 1);
  heat += longRatio * 20;

  return Math.min(Math.round(heat), 100);
}

function buildSignals(news, tweets, heatLevel) {
  const positiveSignals = [];
  const cautionSignals = [];

  if (news.avgScore >= 70) positiveSignals.push('新闻AI评分较高');
  if (news.signalCounts.long > news.signalCounts.short) positiveSignals.push('新闻情绪偏多');
  if (tweets.sentiment === 'positive') positiveSignals.push('推特讨论偏积极');
  if (tweets.tweetCount >= 10) positiveSignals.push('社交媒体关注度高');

  if (heatLevel > 80) cautionSignals.push('舆情热度过高，存在过热风险');
  if (news.avgScore < 40) cautionSignals.push('新闻AI评分较低');
  if (tweets.sentiment === 'negative') cautionSignals.push('推特讨论偏负面');
  if (news.total === 0 && tweets.tweetCount === 0) cautionSignals.push('几乎无公开叙事信息');

  return { positiveSignals, cautionSignals };
}

function determineSentiment(news, tweets) {
  let bullPoints = 0;
  let bearPoints = 0;

  if (news.signalCounts.long > news.signalCounts.short) bullPoints += 2;
  if (news.signalCounts.short > news.signalCounts.long) bearPoints += 2;
  if (news.avgScore >= 60) bullPoints++;
  if (news.avgScore < 40) bearPoints++;

  if (tweets.sentiment === 'positive') bullPoints += 2;
  if (tweets.sentiment === 'negative') bearPoints += 2;

  if (bullPoints > bearPoints + 1) return 'positive';
  if (bearPoints > bullPoints + 1) return 'negative';
  return 'neutral';
}

function buildChineseSummary(token, news, tweets, heatLevel, sentiment) {
  const parts = [];

  // News part
  if (news.total > 0) {
    parts.push(`新闻端有 ${news.total} 篇相关报道，AI平均评分 ${news.avgScore}`);
  } else {
    parts.push('近期无明显新闻报道');
  }

  // Twitter part
  if (tweets.tweetCount > 0) {
    const sentimentCn = { positive: '偏积极', negative: '偏消极', neutral: '中性' }[sentiment];
    parts.push(`推特上有 ${tweets.tweetCount} 条相关讨论，整体情绪${sentimentCn}`);
  } else {
    parts.push('推特讨论较少');
  }

  // Heat assessment
  if (heatLevel > 80) {
    parts.push('⚠️ 社交热度已过高，警惕短期FOMO');
  } else if (heatLevel > 50) {
    parts.push('社交热度适中，市场关注度在上升');
  } else {
    parts.push('社交热度偏低，市场关注不足');
  }

  return `[${token}] ${parts.join('；')}。`;
}
