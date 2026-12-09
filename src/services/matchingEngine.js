/**
 * Smart Matching Engine for Campus Connect
 * Scores every opposite-type Open/Potential Match report out of 100 points:
 *   1. Item Name Similarity (30 pts): Token overlap + Dice bigram similarity
 *   2. Category Match (20 pts): Exact match
 *   3. Colour Match (20 pts): Exact or substring match
 *   4. Campus Location Match (20 pts): Exact match
 *   5. Date Proximity (10 pts): Same day = 10 pts, -2 pts per day difference (min 0)
 */

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'of',
  'in',
  'on',
  'with',
  'my',
  'lost',
  'found',
  'item',
  'colour',
  'color',
]);

function normalizeText(str = '') {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str = '') {
  return normalizeText(str)
    .split(' ')
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function getBigrams(str) {
  const clean = normalizeText(str).replace(/\s+/g, '');
  if (clean.length < 2) return clean ? [clean] : [];
  const bigrams = [];
  for (let i = 0; i < clean.length - 1; i++) {
    bigrams.push(clean.slice(i, i + 2));
  }
  return bigrams;
}

function diceCoefficient(a, b) {
  const bigramsA = getBigrams(a);
  const bigramsB = getBigrams(b);
  if (bigramsA.length === 0 || bigramsB.length === 0) return 0;

  const counts = new Map();
  for (const bg of bigramsA) {
    counts.set(bg, (counts.get(bg) || 0) + 1);
  }

  let intersection = 0;
  for (const bg of bigramsB) {
    const count = counts.get(bg) || 0;
    if (count > 0) {
      intersection++;
      counts.set(bg, count - 1);
    }
  }

  return (2 * intersection) / (bigramsA.length + bigramsB.length);
}

function tokenOverlapScore(nameA, nameB) {
  const tokensA = tokenize(nameA);
  const tokensB = tokenize(nameB);
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  let matched = 0;
  for (const ta of tokensA) {
    const hasMatch = tokensB.some(
      (tb) => tb === ta || tb.includes(ta) || ta.includes(tb) || diceCoefficient(ta, tb) >= 0.72
    );
    if (hasMatch) matched++;
  }

  const maxLen = Math.max(tokensA.length, tokensB.length);
  const minLen = Math.min(tokensA.length, tokensB.length);
  // Blend recall on shorter name with overall Jaccard-like ratio
  return 0.6 * (matched / minLen) + 0.4 * (matched / maxLen);
}

export function computeNameSimilarity(nameA = '', nameB = '') {
  const normA = normalizeText(nameA);
  const normB = normalizeText(nameB);
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;

  const tokenScore = tokenOverlapScore(normA, normB);
  const diceScore = diceCoefficient(normA, normB);
  return Math.min(1, Math.max(tokenScore, diceScore, 0.55 * tokenScore + 0.45 * diceScore));
}

export function scoreMatchPair(lostReport, foundReport) {
  // 1. Item Name Similarity (30 pts)
  const nameRatio = computeNameSimilarity(lostReport.itemName, foundReport.itemName);
  const namePoints = Math.round(nameRatio * 30);

  // 2. Category Match (20 pts)
  const categoryMatch =
    Boolean(lostReport.category) &&
    lostReport.category.toLowerCase() === (foundReport.category || '').toLowerCase();
  const categoryPoints = categoryMatch ? 20 : 0;

  // 3. Colour Match (20 pts)
  const lostColour = normalizeText(lostReport.colour);
  const foundColour = normalizeText(foundReport.colour);
  const colourMatch =
    Boolean(lostColour) &&
    Boolean(foundColour) &&
    (lostColour === foundColour ||
      lostColour.includes(foundColour) ||
      foundColour.includes(lostColour));
  const colourPoints = colourMatch ? 20 : 0;

  // 4. Campus Location Match (20 pts)
  const locationMatch =
    Boolean(lostReport.location) &&
    lostReport.location.toLowerCase() === (foundReport.location || '').toLowerCase();
  const locationPoints = locationMatch ? 20 : 0;

  // 5. Date Proximity (10 pts): Same day = 10 pts, -2 pts per day difference, min 0
  let datePoints = 0;
  let dayDiff = null;
  if (lostReport.date && foundReport.date) {
    const t1 = new Date(lostReport.date).setHours(0, 0, 0, 0);
    const t2 = new Date(foundReport.date).setHours(0, 0, 0, 0);
    if (!Number.isNaN(t1) && !Number.isNaN(t2)) {
      dayDiff = Math.abs(Math.round((t1 - t2) / (1000 * 60 * 60 * 24)));
      datePoints = Math.max(0, 10 - dayDiff * 2);
    }
  }

  const totalScore = Math.min(
    100,
    namePoints + categoryPoints + colourPoints + locationPoints + datePoints
  );

  let tier = 'Low Similarity';
  if (totalScore >= 80) tier = 'Strong Potential Match';
  else if (totalScore >= 60) tier = 'Possible Match';

  return {
    id: `${lostReport.id}__${foundReport.id}`,
    lostReport,
    foundReport,
    score: totalScore,
    tier,
    breakdown: {
      namePoints,
      namePercent: Math.round(nameRatio * 100),
      categoryMatch,
      categoryPoints,
      colourMatch,
      colourPoints,
      locationMatch,
      locationPoints,
      datePoints,
      dayDiff,
    },
  };
}

/**
 * Generates all smart match pairs across active (Open / Potential Match) reports.
 * Optionally filters for a specific report ID.
 */
export function computeAllMatches(reports, { includeLow = false, targetReportId = null } = {}) {
  const activeStatuses = new Set(['Open', 'Potential Match']);
  const lostReports = reports.filter(
    (r) => r.type === 'Lost' && activeStatuses.has(r.status)
  );
  const foundReports = reports.filter(
    (r) => r.type === 'Found' && activeStatuses.has(r.status)
  );

  const pairs = [];

  for (const lost of lostReports) {
    for (const found of foundReports) {
      if (targetReportId && lost.id !== targetReportId && found.id !== targetReportId) {
        continue;
      }
      const result = scoreMatchPair(lost, found);
      if (includeLow || result.score >= 60) {
        pairs.push(result);
      }
    }
  }

  return pairs.sort((a, b) => b.score - a.score);
}
