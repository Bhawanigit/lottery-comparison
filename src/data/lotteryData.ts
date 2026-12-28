export type TabId = 'compare' | 'instant' | 'lab';
export type GoalFilterId = 'all' | 'small-win' | 'top-prize' | 'biggest-jackpot';
export type LabGameId = 'lotto-max' | 'lotto-649' | 'daily-grand';

export interface LotteryGame {
  id: LabGameId;
  name: string;
  pricePerPlay: number;
  playStructure: string;
  topPrizeLabel: string;
  topPrizeSub: string;
  topPrizeOdds: number;
  anyPrizeOdds: number;
  drawDays: string;
  bestFor: string;
  bestForTag: string;
  accentColor: 'emerald' | 'indigo' | 'slate';
  barColor: string;
  accentTextClass: string;
  ringClass: string;
  maxJackpotRank: number;
  topOddsRank: number;
  anyOddsRank: number;
}

export interface BudgetOddsStats {
  plays: number;
  topPrizeProb: number;
  topPrizeOneIn: number;
  anyPrizeProb: number;
  anyPrizePercent: number;
  anyPrizeOneIn: number;
}

export interface LotteryGameWithStats extends LotteryGame {
  stats: BudgetOddsStats;
}

export interface OfficialLink {
  name: string;
  url: string;
}

export interface PlainEnglishItem {
  id: string;
  title: string;
  body: string;
}

export interface InstantTicket {
  id: string;
  name: string;
  price: number;
  topPrizeLabel: string;
  overallOdds: number;
  topPrizesRemaining: number;
  topPrizesTotal: number;
  ticketsLeftPct: number;
  accent: string;
  accentTextClass: string;
  barColor: string;
  gradFrom: string;
  gradTo: string;
  tag: string;
  pattern: 'grid' | 'dots' | 'stars' | 'stripes';
}

export interface LabGameConfig {
  id: LabGameId;
  name: string;
  label: string;
  pool: number;
  pick: number;
  linesPerPlay: number;
  pricePerPlay: number;
  seed: number;
  bonusLabel: string | null;
  bonusPool?: number;
  anyPrizeOdds: string;
  officialJackpotNote: string;
  drawDays: number[];
}

export interface SampleDraw {
  id: string;
  drawNumber: number;
  date: string;
  numbers: number[];
  bonus: number | null;
  sum: number;
  oddCount: number;
  evenCount: number;
  lowCount: number;
  highCount: number;
  isOfficial?: boolean;
}

export interface LiveDrawRecord {
  date: string;
  numbers: number[];
  bonus: number | null;
}

export interface LiveGameUpdate {
  id: LabGameId;
  currentJackpot: string;
  jackpotDetails: string;
  nextDrawDate: string;
  latestDrawDate: string;
  latestNumbers: number[];
  latestBonus: number | null;
  recentDraws: LiveDrawRecord[];
}

export interface GroundedSource {
  title: string;
  url: string;
}

export interface LiveLotterySnapshot {
  fetchedAt: string;
  games: Record<LabGameId, LiveGameUpdate>;
  sources: GroundedSource[];
}

export interface NumberFreqItem {
  number: number;
  count: number;
  overdue: number;
}

export interface ComboCount {
  numbers: number[];
  count: number;
}

export interface DistributionRow {
  label: string;
  count: number;
  percent: number;
}

export interface ComputedLabStats {
  freqList: NumberFreqItem[];
  maxFreq: number;
  minFreq: number;
  hotNumbers: NumberFreqItem[];
  coldNumbers: NumberFreqItem[];
  overdueList: NumberFreqItem[];
  topPairs: ComboCount[];
  topTriples: ComboCount[];
  oddEvenList: DistributionRow[];
  highLowList: DistributionRow[];
  consecutiveStats: {
    none: number;
    pair: number;
    triplePlus: number;
  };
}

export interface GeneratedLine {
  id: number;
  signature: string;
  numbers: number[];
  bonus: number | null;
  oddEven: string;
  highLow: string;
  sum: number;
  presetLabel?: string;
}

export interface SavedPickLine {
  id: string;
  signature: string;
  gameId: LabGameId;
  gameName: string;
  numbers: number[];
  bonus: number | null;
  oddEven: string;
  highLow: string;
  sum: number;
  presetLabel?: string;
  savedAt: string;
}

// Accurate 2026 Canadian National Lottery Data
export const LOTTERY_GAMES: LotteryGame[] = [
  {
    id: 'lotto-max',
    name: 'LOTTO MAX',
    pricePerPlay: 6,
    playStructure: '4 lines of 7 numbers (1–52)',
    topPrizeLabel: 'Up to $90M',
    topPrizeSub: '+ MAXMILLIONS at $50M+ & $100K MAXPLUS prizes',
    topPrizeOdds: 33446140,
    anyPrizeOdds: 5.8,
    drawDays: 'Tue & Fri',
    bestFor: 'Biggest Jackpot',
    bestForTag: 'Biggest Jackpot Potential',
    accentColor: 'emerald',
    barColor: 'bg-emerald-600',
    accentTextClass: 'text-emerald-700',
    ringClass: 'ring-emerald-600 border-emerald-600',
    maxJackpotRank: 1,
    topOddsRank: 3,
    anyOddsRank: 1
  },
  {
    id: 'lotto-649',
    name: 'LOTTO 6/49',
    pricePerPlay: 3,
    playStructure: '1 line of 6 numbers (1–49) + Gold Ball Draw',
    topPrizeLabel: '$5M Classic + Gold Ball',
    topPrizeSub: 'Guaranteed $1M or rolling Gold Ball prize every draw',
    topPrizeOdds: 13983816,
    anyPrizeOdds: 6.6,
    drawDays: 'Wed & Sat',
    bestFor: 'Dual Top-Prize Shots',
    bestForTag: 'Classic + Guaranteed Prize',
    accentColor: 'indigo',
    barColor: 'bg-indigo-600',
    accentTextClass: 'text-indigo-700',
    ringClass: 'ring-indigo-600 border-indigo-600',
    maxJackpotRank: 2,
    topOddsRank: 2,
    anyOddsRank: 2
  },
  {
    id: 'daily-grand',
    name: 'Daily Grand',
    pricePerPlay: 3,
    playStructure: '1 line of 5 numbers (1–49) + 1 Grand Number (1–7)',
    topPrizeLabel: '$1,000 / Day for Life',
    topPrizeSub: 'Or $7M lump-sum cash option',
    topPrizeOdds: 13348188,
    anyPrizeOdds: 6.8,
    drawDays: 'Mon & Thu',
    bestFor: 'Best Top-Prize Odds',
    bestForTag: 'Best Odds for $1M+ Top Prize',
    accentColor: 'slate',
    barColor: 'bg-slate-800',
    accentTextClass: 'text-slate-700',
    ringClass: 'ring-slate-800 border-slate-800',
    maxJackpotRank: 3,
    topOddsRank: 1,
    anyOddsRank: 3
  }
];

export const BUDGET_OPTIONS = [6, 12, 18, 24, 30] as const;

export const OFFICIAL_LINKS: OfficialLink[] = [
  { name: 'OLG (Ontario)', url: 'https://www.olg.ca' },
  { name: 'Loto-Québec', url: 'https://lotoquebec.com' },
  { name: 'BCLC (BC)', url: 'https://www.bclc.com' },
  { name: 'ALC (Atlantic)', url: 'https://www.alc.ca' },
  { name: 'WCLC (Western)', url: 'https://www.wclc.com' }
];

export const PLAIN_ENGLISH_ITEMS: PlainEnglishItem[] = [
  {
    id: 'odds-scale',
    title: 'What does "1 in 13.3M" vs "1 in 33.4M" actually feel like?',
    body: 'On a single ticket, Daily Grand (1 in 13.3M) and LOTTO 6/49 Classic (1 in 14.0M) are roughly 2.5× easier to hit for the top prize than LOTTO MAX (1 in 33.4M). Still, all three are extraordinarily rare—imagine lining up every person in Canada (around 41 million) and picking just one winner.'
  },
  {
    id: 'same-dollar',
    title: 'Why the "Same Dollar" comparison matters',
    body: 'Comparing one LOTTO MAX ticket ($6) against one LOTTO 6/49 ticket ($3) isn’t apples-to-apples because you spent twice as much on LOTTO MAX. When you spend $6 on both, you get 2 separate plays of LOTTO 6/49 or Daily Grand—which nearly doubles your top-prize chance and boosts your any-prize odds above LOTTO MAX.'
  },
  {
    id: 'no-prediction',
    title: 'Why every number combination has the exact same odds',
    body: 'Past draws do not affect future draws. Choosing "hot" numbers, "overdue" numbers, or birthdays gives you the exact same mathematical probability as a random Quick Pick: 1, 2, 3, 4, 5, 6 is just as likely to be drawn as any other set of numbers. (Though random picks reduce the risk of splitting a jackpot with others who picked popular dates.)'
  }
];

export const INSTANT_TICKETS: InstantTicket[] = [
  {
    id: 'crossword-3',
    name: 'Crossword Classic',
    price: 3,
    topPrizeLabel: '$50,000',
    overallOdds: 3.45,
    topPrizesRemaining: 4,
    topPrizesTotal: 6,
    ticketsLeftPct: 38,
    accent: 'emerald',
    accentTextClass: 'text-emerald-700',
    barColor: 'bg-emerald-600',
    gradFrom: '#059669',
    gradTo: '#047857',
    tag: 'Most Popular $3',
    pattern: 'grid'
  },
  {
    id: 'bingo-3',
    name: 'Instant Bingo',
    price: 3,
    topPrizeLabel: '$50,000',
    overallOdds: 3.68,
    topPrizesRemaining: 5,
    topPrizesTotal: 8,
    ticketsLeftPct: 52,
    accent: 'indigo',
    accentTextClass: 'text-indigo-700',
    barColor: 'bg-indigo-600',
    gradFrom: '#4f46e5',
    gradTo: '#3730a3',
    tag: 'Extended Play',
    pattern: 'dots'
  },
  {
    id: 'cash-for-life-4',
    name: 'Cash For Life',
    price: 4,
    topPrizeLabel: '$1,000/wk for Life',
    overallOdds: 3.22,
    topPrizesRemaining: 3,
    topPrizesTotal: 5,
    ticketsLeftPct: 44,
    accent: 'amber',
    accentTextClass: 'text-amber-700',
    barColor: 'bg-amber-600',
    gradFrom: '#d97706',
    gradTo: '#b45309',
    tag: 'Best Overall Odds',
    pattern: 'stars'
  },
  {
    id: 'lucky-7s-2',
    name: 'Lucky 7s',
    price: 2,
    topPrizeLabel: '$20,000',
    overallOdds: 3.85,
    topPrizesRemaining: 2,
    topPrizesTotal: 4,
    ticketsLeftPct: 29,
    accent: 'rose',
    accentTextClass: 'text-rose-700',
    barColor: 'bg-rose-600',
    gradFrom: '#e11d48',
    gradTo: '#be123c',
    tag: 'Lowest Entry Cost',
    pattern: 'stripes'
  },
  {
    id: 'gold-rush-5',
    name: 'Gold Rush',
    price: 5,
    topPrizeLabel: '$100,000',
    overallOdds: 3.31,
    topPrizesRemaining: 6,
    topPrizesTotal: 8,
    ticketsLeftPct: 67,
    accent: 'slate',
    accentTextClass: 'text-slate-700',
    barColor: 'bg-slate-800',
    gradFrom: '#334155',
    gradTo: '#0f172a',
    tag: 'Bigger Top Prize',
    pattern: 'stripes'
  },
  {
    id: 'set-for-life-5',
    name: 'Set for Life',
    price: 5,
    topPrizeLabel: '$100,000',
    overallOdds: 3.52,
    topPrizesRemaining: 1,
    topPrizesTotal: 3,
    ticketsLeftPct: 22,
    accent: 'sky',
    accentTextClass: 'text-sky-700',
    barColor: 'bg-sky-600',
    gradFrom: '#0284c7',
    gradTo: '#0369a1',
    tag: 'Classic Favourite',
    pattern: 'dots'
  }
];

// Statistical Analysis Lab configuration — LOTTO MAX synced to 2026 7/52 pool
export const LAB_GAMES: Record<LabGameId, LabGameConfig> = {
  'lotto-max': {
    id: 'lotto-max',
    name: 'LOTTO MAX',
    label: 'LOTTO MAX (7/52)',
    pool: 52,
    pick: 7,
    linesPerPlay: 4,
    pricePerPlay: 6,
    seed: 104729,
    bonusLabel: null,
    anyPrizeOdds: '1 in 5.8 (per $6 play)',
    officialJackpotNote: '2026 7/52 draw model · 4 lines included per $6 play',
    drawDays: [2, 5] // Tue, Fri
  },
  'lotto-649': {
    id: 'lotto-649',
    name: 'LOTTO 6/49',
    label: 'LOTTO 6/49 (6/49)',
    pool: 49,
    pick: 6,
    linesPerPlay: 1,
    pricePerPlay: 3,
    seed: 229931,
    bonusLabel: null,
    anyPrizeOdds: '1 in 6.6',
    officialJackpotNote: 'Classic 6/49 draw model (+ separate Gold Ball draw)',
    drawDays: [3, 6] // Wed, Sat
  },
  'daily-grand': {
    id: 'daily-grand',
    name: 'Daily Grand',
    label: 'Daily Grand (5/49)',
    pool: 49,
    pick: 5,
    linesPerPlay: 1,
    pricePerPlay: 3,
    seed: 391847,
    bonusLabel: 'GN (1–7)',
    bonusPool: 7,
    anyPrizeOdds: '1 in 6.8',
    officialJackpotNote: '5/49 main numbers + 1/7 Grand Number',
    drawDays: [1, 4] // Mon, Thu
  }
};

// Formatting helpers
export function formatOneIn(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2)}M`;
  }
  if (num >= 1000) {
    return Math.round(num).toLocaleString('en-CA');
  }
  return num.toFixed(1);
}

export function calculateOddsForBudget(game: LotteryGame, budget: number): BudgetOddsStats {
  const plays = Math.floor(budget / game.pricePerPlay);
  const topPrizeProb = 1 - Math.pow(1 - 1 / game.topPrizeOdds, plays);
  const topPrizeOneIn = topPrizeProb > 0 ? 1 / topPrizeProb : game.topPrizeOdds;

  const anyPrizeProb = 1 - Math.pow(1 - 1 / game.anyPrizeOdds, plays);
  const anyPrizePercent = anyPrizeProb * 100;
  const anyPrizeOneIn = anyPrizeProb > 0 ? 1 / anyPrizeProb : game.anyPrizeOdds;

  return {
    plays,
    topPrizeProb,
    topPrizeOneIn,
    anyPrizeProb,
    anyPrizePercent,
    anyPrizeOneIn
  };
}

// Deterministic Mulberry32 PRNG so sample draws are reproducible on every visit
export function createPRNG(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate 64 deterministic historical sample draws per game
export function generateSampleDraws(gameConfig: LabGameConfig, count = 64): SampleDraw[] {
  const rng = createPRNG(gameConfig.seed);
  const draws: SampleDraw[] = [];
  const startDate = new Date('2026-12-26T12:00:00');
  const cursor = new Date(startDate);

  const dates: string[] = [];
  while (dates.length < count) {
    if (gameConfig.drawDays.includes(cursor.getDay())) {
      dates.push(cursor.toISOString().slice(0, 10));
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  const midpoint = Math.floor(gameConfig.pool / 2);

  for (let i = 0; i < count; i++) {
    const picked = new Set<number>();
    while (picked.size < gameConfig.pick) {
      picked.add(Math.floor(rng() * gameConfig.pool) + 1);
    }
    const numbers = Array.from(picked).sort((a, b) => a - b);
    const bonus = gameConfig.bonusPool
      ? Math.floor(rng() * gameConfig.bonusPool) + 1
      : null;
    const sum = numbers.reduce((acc, n) => acc + n, 0);
    const oddCount = numbers.filter((n) => n % 2 === 1).length;
    const evenCount = numbers.length - oddCount;
    const lowCount = numbers.filter((n) => n <= midpoint).length;
    const highCount = numbers.length - lowCount;

    draws.push({
      id: `${gameConfig.id}-${i}`,
      drawNumber: 1000 + (count - i),
      date: dates[i],
      numbers,
      bonus,
      sum,
      oddCount,
      evenCount,
      lowCount,
      highCount
    });
  }
  return draws;
}

export const SAMPLE_DATASETS: Record<LabGameId, SampleDraw[]> = {
  'lotto-max': generateSampleDraws(LAB_GAMES['lotto-max'], 64),
  'lotto-649': generateSampleDraws(LAB_GAMES['lotto-649'], 64),
  'daily-grand': generateSampleDraws(LAB_GAMES['daily-grand'], 64)
};

// Exact combinatorial C(n, k)
export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) {
    result = (result * (n - i + 1)) / i;
  }
  return Math.round(result);
}

// Longest consecutive run inside a sorted number array
export function getMaxConsecutiveRun(sortedNums: number[]): number {
  let maxRun = 1;
  let current = 1;
  for (let i = 1; i < sortedNums.length; i++) {
    if (sortedNums[i] === sortedNums[i - 1] + 1) {
      current += 1;
      if (current > maxRun) maxRun = current;
    } else {
      current = 1;
    }
  }
  return maxRun;
}

// Compute all statistical metrics for a selected game
export function computeGameStats(
  gameConfig: LabGameConfig,
  draws: SampleDraw[]
): ComputedLabStats {
  const freq: Record<number, number> = {};
  const lastSeenIndex: Record<number, number> = {};
  for (let n = 1; n <= gameConfig.pool; n++) {
    freq[n] = 0;
    lastSeenIndex[n] = draws.length;
  }

  const pairCounts: Record<string, number> = {};
  const tripleCounts: Record<string, number> = {};
  const oddEvenDist: Record<string, number> = {};
  const highLowDist: Record<string, number> = {};
  const consecutiveStats = { none: 0, pair: 0, triplePlus: 0 };

  draws.forEach((draw, idx) => {
    const nums = draw.numbers;

    nums.forEach((n) => {
      freq[n] += 1;
      if (lastSeenIndex[n] === draws.length) {
        lastSeenIndex[n] = idx;
      }
    });

    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        const pairKey = `${nums[i]}-${nums[j]}`;
        pairCounts[pairKey] = (pairCounts[pairKey] || 0) + 1;
        for (let k = j + 1; k < nums.length; k++) {
          const tripleKey = `${nums[i]}-${nums[j]}-${nums[k]}`;
          tripleCounts[tripleKey] = (tripleCounts[tripleKey] || 0) + 1;
        }
      }
    }

    const oeKey = `${draw.oddCount} Odd / ${draw.evenCount} Even`;
    oddEvenDist[oeKey] = (oddEvenDist[oeKey] || 0) + 1;

    const hlKey = `${draw.lowCount} Low / ${draw.highCount} High`;
    highLowDist[hlKey] = (highLowDist[hlKey] || 0) + 1;

    const maxRun = getMaxConsecutiveRun(nums);
    if (maxRun >= 3) consecutiveStats.triplePlus += 1;
    else if (maxRun === 2) consecutiveStats.pair += 1;
    else consecutiveStats.none += 1;
  });

  const freqList: NumberFreqItem[] = Object.entries(freq).map(([num, count]) => {
    const n = Number(num);
    return {
      number: n,
      count,
      overdue: lastSeenIndex[n]
    };
  });

  const maxFreq = Math.max(...freqList.map((f) => f.count));
  const minFreq = Math.min(...freqList.map((f) => f.count));

  const hotNumbers = [...freqList]
    .sort((a, b) => b.count - a.count || a.number - b.number)
    .slice(0, 6);

  const coldNumbers = [...freqList]
    .sort((a, b) => a.count - b.count || a.number - b.number)
    .slice(0, 6);

  const overdueList = [...freqList]
    .sort((a, b) => b.overdue - a.overdue || a.number - b.number)
    .slice(0, 12);

  const topPairs: ComboCount[] = Object.entries(pairCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, count]) => ({ numbers: key.split('-').map(Number), count }));

  const topTriples: ComboCount[] = Object.entries(tripleCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, count]) => ({ numbers: key.split('-').map(Number), count }));

  const oddEvenList: DistributionRow[] = Object.entries(oddEvenDist)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      percent: (count / draws.length) * 100
    }));

  const highLowList: DistributionRow[] = Object.entries(highLowDist)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      percent: (count / draws.length) * 100
    }));

  return {
    freqList,
    maxFreq,
    minFreq,
    hotNumbers,
    coldNumbers,
    overdueList,
    topPairs,
    topTriples,
    oddEvenList,
    highLowList,
    consecutiveStats
  };
}

// LocalStorage persistence for Saved Quick Pick favorite lines
const SAVED_PICKS_STORAGE_KEY = 'lotteryComparison_savedLines_v1';

export function buildLineSignature(
  gameId: LabGameId,
  numbers: number[],
  bonus: number | null
): string {
  return `${gameId}:${numbers.join('-')}${bonus !== null ? `+${bonus}` : ''}`;
}

export function loadSavedPicks(): SavedPickLine[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PICKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedPickLine =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SavedPickLine).id === 'string' &&
        typeof (item as SavedPickLine).signature === 'string' &&
        typeof (item as SavedPickLine).gameId === 'string' &&
        Array.isArray((item as SavedPickLine).numbers)
    );
  } catch {
    return [];
  }
}

export function persistSavedPicks(lines: SavedPickLine[]): void {
  try {
    window.localStorage.setItem(SAVED_PICKS_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Storage quota or private browsing restrictions — fail silently
  }
}

// Live Google-grounded snapshot cache & draw merging
const LIVE_SNAPSHOT_STORAGE_KEY = 'lotteryComparison_liveSnapshot_v1';

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function loadCachedLiveSnapshot(): LiveLotterySnapshot | null {
  try {
    const raw = window.localStorage.getItem(LIVE_SNAPSHOT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as LiveLotterySnapshot).fetchedAt === 'string' &&
      typeof (parsed as LiveLotterySnapshot).games === 'object' &&
      (parsed as LiveLotterySnapshot).games !== null
    ) {
      return parsed as LiveLotterySnapshot;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistCachedLiveSnapshot(snapshot: LiveLotterySnapshot): void {
  try {
    window.localStorage.setItem(LIVE_SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage write errors
  }
}

export function clearCachedLiveSnapshot(): void {
  try {
    window.localStorage.removeItem(LIVE_SNAPSHOT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function mergeOfficialDrawsWithSample(
  gameConfig: LabGameConfig,
  liveGame: LiveGameUpdate | undefined,
  sampleDraws: SampleDraw[]
): { mergedDraws: SampleDraw[]; officialCount: number } {
  if (!liveGame || !Array.isArray(liveGame.recentDraws) || liveGame.recentDraws.length === 0) {
    return { mergedDraws: sampleDraws, officialCount: 0 };
  }

  const midpoint = Math.floor(gameConfig.pool / 2);
  const officialDraws: SampleDraw[] = [];
  const usedDates = new Set<string>();

  liveGame.recentDraws.forEach((draw, idx) => {
    const validNums = draw.numbers
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= gameConfig.pool)
      .sort((a, b) => a - b);

    if (validNums.length !== gameConfig.pick || usedDates.has(draw.date)) {
      return;
    }
    usedDates.add(draw.date);

    const sum = validNums.reduce((acc, n) => acc + n, 0);
    const oddCount = validNums.filter((n) => n % 2 === 1).length;
    const evenCount = validNums.length - oddCount;
    const lowCount = validNums.filter((n) => n <= midpoint).length;
    const highCount = validNums.length - lowCount;

    officialDraws.push({
      id: `official-${gameConfig.id}-${idx}-${draw.date}`,
      drawNumber: 2000 + (liveGame.recentDraws.length - idx),
      date: draw.date,
      numbers: validNums,
      bonus: draw.bonus,
      sum,
      oddCount,
      evenCount,
      lowCount,
      highCount,
      isOfficial: true
    });
  });

  if (officialDraws.length === 0) {
    return { mergedDraws: sampleDraws, officialCount: 0 };
  }

  const remainingSample = sampleDraws
    .filter((d) => !usedDates.has(d.date))
    .slice(0, Math.max(0, 64 - officialDraws.length));

  return {
    mergedDraws: [...officialDraws, ...remainingSample],
    officialCount: officialDraws.length
  };
}

