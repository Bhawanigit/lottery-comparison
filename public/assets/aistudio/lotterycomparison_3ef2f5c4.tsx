import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Sparkles,
  Scale,
  Info,
  ShieldCheck,
  ExternalLink,
  Calendar,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Award,
  TrendingUp,
  CheckCircle2,
  HeartHandshake,
  BarChart3,
  Flame,
  Snowflake,
  Clock,
  Shuffle,
  Copy,
  Check,
  Search,
  Calculator,
  Layers,
  AlertTriangle,
  Ticket
} from 'lucide-react';

// Accurate 2026 Canadian National Lottery Data
const LOTTERY_GAMES = [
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
    barColor: 'bg-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ringClass: 'ring-emerald-500 border-emerald-500',
    maxJackpotRank: 1, // 1 = best
    topOddsRank: 3,    // 1 = best
    anyOddsRank: 1     // 1 = best (1 in 5.8 per $6 play)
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
    barColor: 'bg-indigo-500',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    ringClass: 'ring-indigo-500 border-indigo-500',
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
    barColor: 'bg-slate-700',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    ringClass: 'ring-slate-600 border-slate-600',
    maxJackpotRank: 3,
    topOddsRank: 1,
    anyOddsRank: 3
  }
];

const BUDGET_OPTIONS = [6, 12, 18, 24, 30];

const GOAL_FILTERS = [
  { id: 'all', label: 'All Games', icon: Scale },
  { id: 'small-win', label: 'Best Odds for ANY Prize (Small Win)', icon: Sparkles },
  { id: 'top-prize', label: 'Best Odds for $1M+ (Top Prize)', icon: Award },
  { id: 'biggest-jackpot', label: 'Biggest Jackpot Potential', icon: Trophy }
];

const OFFICIAL_LINKS = [
  { name: 'OLG (Ontario)', url: 'https://www.olg.ca' },
  { name: 'Loto-Québec', url: 'https://lotoquebec.com' },
  { name: 'BCLC (BC)', url: 'https://www.bclc.com' },
  { name: 'ALC (Atlantic)', url: 'https://www.alc.ca' },
  { name: 'WCLC (Western)', url: 'https://www.wclc.com' }
];

const PLAIN_ENGLISH_ITEMS = [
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

// Formatting helpers
function formatOneIn(num) {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2)}M`;
  }
  if (num >= 1000) {
    return Math.round(num).toLocaleString('en-CA');
  }
  return num.toFixed(1);
}

function calculateOddsForBudget(game, budget) {
  const plays = Math.floor(budget / game.pricePerPlay);
  // Exact independent-trial formula: 1 - (1 - 1/odds)^plays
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

// ============================================================================
// STATISTICAL ANALYSIS LAB — CONFIG, DETERMINISTIC GENERATOR & MATH HELPERS
// ============================================================================

const LAB_GAMES = {
  'lotto-max': {
    id: 'lotto-max',
    name: 'LOTTO MAX',
    label: 'LOTTO MAX (7/50)',
    pool: 50,
    pick: 7,
    seed: 104729,
    bonusLabel: null,
    anyPrizeOdds: '1 in 5.8 (per $6 play)',
    officialJackpotNote: 'Standard 7/50 draw model (sample analysis)',
    drawDays: [2, 5] // Tue, Fri
  },
  'lotto-649': {
    id: 'lotto-649',
    name: 'LOTTO 6/49',
    label: 'LOTTO 6/49 (6/49)',
    pool: 49,
    pick: 6,
    seed: 229931,
    bonusLabel: null,
    anyPrizeOdds: '1 in 6.6',
    officialJackpotNote: 'Classic 6/49 draw model',
    drawDays: [3, 6] // Wed, Sat
  },
  'daily-grand': {
    id: 'daily-grand',
    name: 'Daily Grand',
    label: 'Daily Grand (5/49)',
    pool: 49,
    pick: 5,
    seed: 391847,
    bonusLabel: 'GN (1–7)',
    anyPrizeOdds: '1 in 6.8',
    officialJackpotNote: '5/49 + 1/7 Grand Number',
    bonusPool: 7,
    drawDays: [1, 4] // Mon, Thu
  }
};

// Simple deterministic PRNG (Mulberry32) so sample data is identical on every load
function createPRNG(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate 64 realistic deterministic historical sample draws per game
function generateSampleDraws(gameConfig, count = 64) {
  const rng = createPRNG(gameConfig.seed);
  const draws = [];
  const startDate = new Date('2026-12-26T12:00:00');
  let cursor = new Date(startDate);

  // Move backwards hitting the game's draw days
  const dates = [];
  while (dates.length < count) {
    if (gameConfig.drawDays.includes(cursor.getDay())) {
      dates.push(cursor.toISOString().slice(0, 10));
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < count; i++) {
    const picked = new Set();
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
    const midpoint = Math.floor(gameConfig.pool / 2);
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

// Precompute sample datasets once
const SAMPLE_DATASETS = {
  'lotto-max': generateSampleDraws(LAB_GAMES['lotto-max'], 64),
  'lotto-649': generateSampleDraws(LAB_GAMES['lotto-649'], 64),
  'daily-grand': generateSampleDraws(LAB_GAMES['daily-grand'], 64)
};

// Standard ES2015-compatible combinatorial C(n, k)
function combinations(n, k) {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) {
    result = (result * (n - i + 1)) / i;
  }
  return Math.round(result);
}

// Longest consecutive run inside a sorted array of numbers
function getMaxConsecutiveRun(sortedNums) {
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

// Compute all 10 statistical metrics for a selected game
function computeGameStats(gameConfig, draws) {
  const freq = {};
  const lastSeenIndex = {}; // 0 = most recent draw
  for (let n = 1; n <= gameConfig.pool; n++) {
    freq[n] = 0;
    lastSeenIndex[n] = draws.length;
  }

  const pairCounts = {};
  const tripleCounts = {};
  const oddEvenDist = {};
  const highLowDist = {};
  const consecutiveStats = { none: 0, pair: 0, triplePlus: 0 };

  draws.forEach((draw, idx) => {
    const nums = draw.numbers;

    // 1. Frequency & 3. Overdue tracking
    nums.forEach((n) => {
      freq[n] += 1;
      if (lastSeenIndex[n] === draws.length) {
        lastSeenIndex[n] = idx;
      }
    });

    // 4. Pairs & Triples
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

    // 5. Odd/Even
    const oeKey = `${draw.oddCount} Odd / ${draw.evenCount} Even`;
    oddEvenDist[oeKey] = (oddEvenDist[oeKey] || 0) + 1;

    // 6. High/Low
    const hlKey = `${draw.lowCount} Low / ${draw.highCount} High`;
    highLowDist[hlKey] = (highLowDist[hlKey] || 0) + 1;

    // 7. Consecutive numbers
    const maxRun = getMaxConsecutiveRun(nums);
    if (maxRun >= 3) consecutiveStats.triplePlus += 1;
    else if (maxRun === 2) consecutiveStats.pair += 1;
    else consecutiveStats.none += 1;
  });

  const freqList = Object.entries(freq).map(([num, count]) => ({
    number: Number(num),
    count,
    overdue: lastSeenIndex[num]
  }));

  const maxFreq = Math.max(...freqList.map((f) => f.count));
  const minFreq = Math.min(...freqList.map((f) => f.count));

  // 2. Hot (top 6) and Cold (bottom 6)
  const sortedByFreqDesc = [...freqList].sort(
    (a, b) => b.count - a.count || a.number - b.number
  );
  const hotNumbers = sortedByFreqDesc.slice(0, 6);
  const coldNumbers = [...freqList]
    .sort((a, b) => a.count - b.count || a.number - b.number)
    .slice(0, 6);

  // 3. Overdue sorted by longest drought
  const overdueList = [...freqList]
    .sort((a, b) => b.overdue - a.overdue || a.number - b.number)
    .slice(0, 12);

  // 4. Top recurring pairs & triples
  const topPairs = Object.entries(pairCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, count]) => ({ numbers: key.split('-').map(Number), count }));

  const topTriples = Object.entries(tripleCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, count]) => ({ numbers: key.split('-').map(Number), count }));

  const oddEvenList = Object.entries(oddEvenDist)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      percent: (count / draws.length) * 100
    }));

  const highLowList = Object.entries(highLowDist)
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

// Interactive Statistical Analysis Lab Component
function StatisticalAnalysisLab() {
  const [selectedLabGameId, setSelectedLabGameId] = useState('lotto-max');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHeatmapNum, setSelectedHeatmapNum] = useState(null);

  // Combination Generator State
  const [genLines, setGenLines] = useState(5);
  const [oeFilter, setOeFilter] = useState('any'); // 'any' | 'balanced'
  const [hlFilter, setHlFilter] = useState('any'); // 'any' | 'balanced'
  const [consecFilter, setConsecFilter] = useState('any'); // 'any' | 'allow' | 'avoid'
  const [tempFilter, setTempFilter] = useState('any'); // 'any' | 'hot' | 'cold'
  const [generatedLines, setGeneratedLines] = useState([]);
  const [copied, setCopied] = useState(false);

  const gameConfig = LAB_GAMES[selectedLabGameId];
  const draws = SAMPLE_DATASETS[selectedLabGameId];
  const midpoint = Math.floor(gameConfig.pool / 2);

  const stats = useMemo(
    () => computeGameStats(gameConfig, draws),
    [gameConfig, draws]
  );

  // Exact combinatorial odds
  const mainCombos = combinations(gameConfig.pool, gameConfig.pick);
  const totalJackpotCombos = gameConfig.bonusPool
    ? mainCombos * gameConfig.bonusPool
    : mainCombos;

  // Filtered draw history for search table
  const filteredDraws = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return draws.slice(0, 15);
    return draws.filter(
      (d) =>
        d.date.includes(q) ||
        d.numbers.some((n) => String(n) === q) ||
        d.numbers.join(' ').includes(q)
    );
  }, [draws, searchQuery]);

  // Generate combinations matching chosen exploration filters
  const handleGenerate = () => {
    const hotSet = new Set(stats.hotNumbers.map((h) => h.number));
    const coldSet = new Set(stats.coldNumbers.map((c) => c.number));
    const results = [];

    for (let i = 0; i < genLines; i++) {
      let bestLine = null;
      for (let attempt = 0; attempt < 250; attempt++) {
        const picked = new Set();
        // Optionally seed 1 hot or cold number
        if (tempFilter === 'hot') {
          const hotArr = Array.from(hotSet);
          picked.add(hotArr[Math.floor(Math.random() * hotArr.length)]);
        } else if (tempFilter === 'cold') {
          const coldArr = Array.from(coldSet);
          picked.add(coldArr[Math.floor(Math.random() * coldArr.length)]);
        }

        while (picked.size < gameConfig.pick) {
          picked.add(Math.floor(Math.random() * gameConfig.pool) + 1);
        }
        const sorted = Array.from(picked).sort((a, b) => a - b);

        // Apply filters
        const oddCount = sorted.filter((n) => n % 2 === 1).length;
        const lowCount = sorted.filter((n) => n <= midpoint).length;
        const maxRun = getMaxConsecutiveRun(sorted);

        if (oeFilter === 'balanced' && Math.abs(oddCount - (gameConfig.pick - oddCount)) > 1) {
          continue;
        }
        if (hlFilter === 'balanced' && Math.abs(lowCount - (gameConfig.pick - lowCount)) > 1) {
          continue;
        }
        if (consecFilter === 'avoid' && maxRun >= 2) {
          continue;
        }
        if (consecFilter === 'allow' && maxRun < 2) {
          continue;
        }

        bestLine = sorted;
        break;
      }

      // Fallback if filters are very strict
      if (!bestLine) {
        const picked = new Set();
        while (picked.size < gameConfig.pick) {
          picked.add(Math.floor(Math.random() * gameConfig.pool) + 1);
        }
        bestLine = Array.from(picked).sort((a, b) => a - b);
      }

      const bonus = gameConfig.bonusPool
        ? Math.floor(Math.random() * gameConfig.bonusPool) + 1
        : null;
      const oddCount = bestLine.filter((n) => n % 2 === 1).length;
      const lowCount = bestLine.filter((n) => n <= midpoint).length;

      results.push({
        id: i + 1,
        numbers: bestLine,
        bonus,
        oddEven: `${oddCount}O / ${gameConfig.pick - oddCount}E`,
        highLow: `${lowCount}L / ${gameConfig.pick - lowCount}H`,
        sum: bestLine.reduce((a, b) => a + b, 0)
      });
    }

    setGeneratedLines(results);
    setCopied(false);
  };

  // One-click Smart Quick Pick presets with statistical exploration notes
  const handleQuickPickPreset = (preset) => {
    const hotArr = stats.hotNumbers.map((h) => h.number);
    const coldArr = stats.coldNumbers.map((c) => c.number);
    let bestLine = null;

    for (let attempt = 0; attempt < 300; attempt++) {
      const picked = new Set();
      if (preset === 'hot-cold') {
        picked.add(hotArr[Math.floor(Math.random() * hotArr.length)]);
        picked.add(coldArr[Math.floor(Math.random() * coldArr.length)]);
      } else if (preset === 'anti-birthday') {
        // Prefer numbers above 31 to reduce jackpot-splitting with date pickers
        while (picked.size < Math.min(3, gameConfig.pick)) {
          const n = 32 + Math.floor(Math.random() * (gameConfig.pool - 31));
          picked.add(n);
        }
      }

      while (picked.size < gameConfig.pick) {
        picked.add(Math.floor(Math.random() * gameConfig.pool) + 1);
      }

      const sorted = Array.from(picked).sort((a, b) => a - b);
      const oddCount = sorted.filter((n) => n % 2 === 1).length;
      const lowCount = sorted.filter((n) => n <= midpoint).length;

      if (preset === 'balanced') {
        if (
          Math.abs(oddCount - (gameConfig.pick - oddCount)) <= 1 &&
          Math.abs(lowCount - (gameConfig.pick - lowCount)) <= 1
        ) {
          bestLine = sorted;
          break;
        }
      } else {
        bestLine = sorted;
        break;
      }
    }

    if (!bestLine) {
      const picked = new Set();
      while (picked.size < gameConfig.pick) {
        picked.add(Math.floor(Math.random() * gameConfig.pool) + 1);
      }
      bestLine = Array.from(picked).sort((a, b) => a - b);
    }

    const bonus = gameConfig.bonusPool
      ? Math.floor(Math.random() * gameConfig.bonusPool) + 1
      : null;
    const oddCount = bestLine.filter((n) => n % 2 === 1).length;
    const lowCount = bestLine.filter((n) => n <= midpoint).length;

    setGeneratedLines([
      {
        id: 1,
        numbers: bestLine,
        bonus,
        oddEven: `${oddCount}O / ${gameConfig.pick - oddCount}E`,
        highLow: `${lowCount}L / ${gameConfig.pick - lowCount}H`,
        sum: bestLine.reduce((a, b) => a + b, 0)
      }
    ]);
    setCopied(false);
  };

  const handleCopy = () => {
    if (generatedLines.length === 0) return;
    const text = generatedLines
      .map(
        (line) =>
          `Line ${line.id}: ${line.numbers.join(', ')}${
            line.bonus ? ` + GN ${line.bonus}` : ''
          }`
      )
      .join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Lab Header & Honest Sample Data Banner */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Statistical Analysis Lab
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              Explore all 10 historical statistics and combinatorial probabilities across 64 sample draws.
            </p>
          </div>

          {/* Game Selector */}
          <div className="flex flex-wrap gap-2">
            {Object.values(LAB_GAMES).map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  setSelectedLabGameId(g.id);
                  setSelectedHeatmapNum(null);
                  setGeneratedLines([]);
                }}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  selectedLabGameId === g.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p>
            <strong>Demo &amp; Exploration Only:</strong> Built-in draw history uses a deterministic
            <strong> simulated sample dataset (64 draws per game)</strong> for interactive demonstration.
            Historical frequencies, hot/cold tags, and generated combinations <strong>do not predict</strong> or
            improve future winning chances.
          </p>
        </div>
      </section>

      {/* 10. Mathematical Winning Probability Card */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">
            10. Mathematical Winning Probability — {gameConfig.label}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Combinatorial Formula
            </div>
            <div className="mt-1.5 font-mono text-base sm:text-lg font-bold text-slate-900">
              C({gameConfig.pool}, {gameConfig.pick})
              {gameConfig.bonusPool ? ` × ${gameConfig.bonusPool}` : ''}
            </div>
            <p className="text-xs text-slate-500 mt-1">{gameConfig.officialJackpotNote}</p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Exact Jackpot Odds
            </div>
            <div className="mt-1.5 font-mono text-base sm:text-lg font-bold text-slate-900">
              1 in {Number(totalJackpotCombos).toLocaleString('en-CA')}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Every single combination has this exact probability.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Overall Any-Prize Odds
            </div>
            <div className="mt-1.5 font-mono text-base sm:text-lg font-bold text-emerald-800">
              {gameConfig.anyPrizeOdds}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Includes free plays &amp; lower-tier cash prizes.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Historical Number Frequency Heatmap */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">
              1. Historical Number Frequency (64 Sample Draws)
            </h3>
          </div>
          {selectedHeatmapNum && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              Number #{selectedHeatmapNum.number}: drawn {selectedHeatmapNum.count}× (last seen{' '}
              {selectedHeatmapNum.overdue === 0
                ? 'most recent draw'
                : `${selectedHeatmapNum.overdue} draws ago`}
              )
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {stats.freqList.map((item) => {
            const ratio =
              stats.maxFreq === stats.minFreq
                ? 0.5
                : (item.count - stats.minFreq) / (stats.maxFreq - stats.minFreq);
            const bgClass =
              ratio > 0.75
                ? 'bg-emerald-600 text-white border-emerald-700'
                : ratio > 0.5
                ? 'bg-emerald-200 text-emerald-950 border-emerald-300'
                : ratio > 0.25
                ? 'bg-slate-100 text-slate-800 border-slate-200'
                : 'bg-sky-50 text-sky-900 border-sky-200';
            const isSelected = selectedHeatmapNum?.number === item.number;

            return (
              <button
                key={item.number}
                onClick={() => setSelectedHeatmapNum(item)}
                className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${bgClass} ${
                  isSelected ? 'ring-2 ring-indigo-600 scale-105' : 'hover:scale-105'
                }`}
              >
                <div className="text-sm font-bold leading-none">{item.number}</div>
                <div className="text-[10px] opacity-85 mt-1">{item.count}×</div>
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-sky-50 border border-sky-200" /> Less frequent
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-300" /> Average+
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-emerald-600" /> Most frequent
          </span>
        </div>
      </section>

      {/* 2. Hot & Cold + 3. Overdue Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            2. Hot &amp; Cold Numbers
          </h3>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Top 6 Hot (Most Frequent)
            </div>
            <div className="flex flex-wrap gap-2">
              {stats.hotNumbers.map((h) => (
                <div
                  key={h.number}
                  className="px-3.5 py-2 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-sm font-bold flex items-center gap-1.5"
                >
                  <span>#{h.number}</span>
                  <span className="text-xs font-normal opacity-80">({h.count}×)</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5" /> Bottom 6 Cold (Least Frequent)
            </div>
            <div className="flex flex-wrap gap-2">
              {stats.coldNumbers.map((c) => (
                <div
                  key={c.number}
                  className="px-3.5 py-2 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-sm font-bold flex items-center gap-1.5"
                >
                  <span>#{c.number}</span>
                  <span className="text-xs font-normal opacity-80">({c.count}×)</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            3. Overdue Number Tracking (Longest Drought)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {stats.overdueList.map((item) => (
              <div
                key={item.number}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
              >
                <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-sm text-slate-900">
                  {item.number}
                </span>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900">{item.overdue}</div>
                  <div className="text-[10px] text-slate-500">draws ago</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Number Pair & Triple Analysis */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          4. Top Recurring Pairs &amp; Triples
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Top 2-Number Pairs
            </div>
            <div className="space-y-2">
              {stats.topPairs.map((pair, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex gap-1.5">
                    {pair.numbers.map((n) => (
                      <span
                        key={n}
                        className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Seen {pair.count} times
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Top 3-Number Triples
            </div>
            <div className="space-y-2">
              {stats.topTriples.map((triple, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex gap-1.5">
                    {triple.numbers.map((n) => (
                      <span
                        key={n}
                        className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-600">
                    Seen {triple.count} times
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Odd/Even + 6. High/Low + 7. Consecutive Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">5. Odd / Even Distribution</h3>
          <div className="space-y-3">
            {stats.oddEvenList.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{row.label}</span>
                  <span>
                    {row.count} ({row.percent.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            6. High / Low Distribution (Midpoint: {midpoint})
          </h3>
          <div className="space-y-3">
            {stats.highLowList.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{row.label}</span>
                  <span>
                    {row.count} ({row.percent.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">7. Consecutive Numbers</h3>
          <div className="space-y-3">
            {[
              { label: 'No consecutive numbers', count: stats.consecutiveStats.none, color: 'bg-slate-600' },
              { label: 'Contains consecutive pair', count: stats.consecutiveStats.pair, color: 'bg-amber-500' },
              { label: 'Contains triple+ sequence', count: stats.consecutiveStats.triplePlus, color: 'bg-rose-500' }
            ].map((row) => {
              const pct = (row.count / draws.length) * 100;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{row.label}</span>
                    <span>
                      {row.count} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 9. Interactive Number Combination Generator */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Shuffle className="w-5 h-5 text-indigo-600" />
              9. Quick Pick &amp; Exploration Generator
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Every generated line has the exact same mathematical probability (1 in{' '}
              {Number(totalJackpotCombos).toLocaleString('en-CA')}).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              Generate {genLines} {genLines === 1 ? 'Line' : 'Lines'}
            </button>
            {generatedLines.length > 0 && (
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
        </div>

        {/* One-Click Quick Pick Presets */}
        <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            One-Click Smart Quick Pick Presets
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleQuickPickPreset('balanced')}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-indigo-600 hover:text-white border border-indigo-200 text-indigo-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Balanced Odd/Even &amp; High/Low
            </button>
            <button
              onClick={() => handleQuickPickPreset('anti-birthday')}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-indigo-600 hover:text-white border border-indigo-200 text-indigo-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Include &gt;31 (Split-Pot Guard)
            </button>
            <button
              onClick={() => handleQuickPickPreset('hot-cold')}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-indigo-600 hover:text-white border border-indigo-200 text-indigo-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Hot + Cold Mix
            </button>
            <button
              onClick={() => handleQuickPickPreset('random')}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-indigo-600 hover:text-white border border-indigo-200 text-indigo-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Pure Random Quick Pick
            </button>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Statistical Suggestion:</strong> No pattern increases your chance of winning a draw,
            since every combination has equal odds. However, including numbers <strong>above 31</strong>{' '}
            reduces the risk of splitting a jackpot with players who pick birthdays, and choosing a game
            like <strong>Daily Grand</strong> offers ~2.5× better top-prize odds per play than LOTTO MAX.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <label className="space-y-1 text-xs font-medium text-slate-600">
            Lines
            <select
              value={genLines}
              onChange={(e) => setGenLines(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              {[1, 3, 5, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'line' : 'lines'}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-slate-600">
            Odd / Even
            <select
              value={oeFilter}
              onChange={(e) => setOeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              <option value="any">Any Mix</option>
              <option value="balanced">Balanced</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-slate-600">
            High / Low
            <select
              value={hlFilter}
              onChange={(e) => setHlFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              <option value="any">Any Mix</option>
              <option value="balanced">Balanced</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-slate-600">
            Consecutive
            <select
              value={consecFilter}
              onChange={(e) => setConsecFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              <option value="any">Any</option>
              <option value="avoid">Avoid</option>
              <option value="allow">Include Pair</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-slate-600 col-span-2 sm:col-span-1">
            Seed Number
            <select
              value={tempFilter}
              onChange={(e) => setTempFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
            >
              <option value="any">Random</option>
              <option value="hot">Include Hot</option>
              <option value="cold">Include Cold</option>
            </select>
          </label>
        </div>

        {/* Output */}
        {generatedLines.length > 0 && (
          <div className="space-y-2.5 pt-2">
            {generatedLines.map((line) => (
              <div
                key={line.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-400 w-12">
                    #{line.id}
                  </span>
                  {line.numbers.map((n) => (
                    <span
                      key={n}
                      className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-sm font-bold text-slate-900"
                    >
                      {n}
                    </span>
                  ))}
                  {line.bonus && (
                    <span className="px-2.5 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-xs font-bold text-amber-800">
                      GN {line.bonus}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 pl-14 sm:pl-0">
                  <span>{line.oddEven}</span>
                  <span>{line.highLow}</span>
                  <span>Sum: {line.sum}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 8. Historical Winning Combinations Table */}
      <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              8. Historical Sample Combinations
            </h3>
            <p className="text-xs text-slate-500">
              Showing {filteredDraws.length} of {draws.length} simulated draws for {gameConfig.label}.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by date or number..."
              className="w-full pl-9 pr-3 py-2 rounded-full border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                <th className="py-3 px-6">Draw Date</th>
                <th className="py-3 px-4">Sample Winning Numbers</th>
                <th className="py-3 px-4">Odd / Even</th>
                <th className="py-3 px-6 text-right">Sum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredDraws.map((draw) => (
                <tr key={draw.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {draw.date}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {draw.numbers.map((n) => (
                        <span
                          key={n}
                          className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-800"
                        >
                          {n}
                        </span>
                      ))}
                      {draw.bonus && (
                        <span className="px-2 h-7 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[11px] font-bold text-amber-800">
                          GN {draw.bonus}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {draw.oddCount}O / {draw.evenCount}E
                  </td>
                  <td className="py-3 px-6 text-right font-mono text-xs font-semibold text-slate-800">
                    {draw.sum}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// INSTANT / SCRATCH TICKETS TAB — SAMPLE DATA & INLINE SVG TICKET ARTWORK
// ============================================================================

const INSTANT_TICKETS = [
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
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barColor: 'bg-emerald-500',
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
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    barColor: 'bg-indigo-500',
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
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barColor: 'bg-amber-500',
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
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barColor: 'bg-rose-500',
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
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    barColor: 'bg-slate-700',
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
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barColor: 'bg-sky-500',
    gradFrom: '#0284c7',
    gradTo: '#0369a1',
    tag: 'Classic Favourite',
    pattern: 'dots'
  }
];

function ScratchTicketVisual({ ticket }) {
  // Game-specific original SVG play-area art (no copyrighted logos/photos)
  const renderPlayArea = () => {
    switch (ticket.pattern) {
      case 'grid': // Crossword Classic
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#ffffff" fillOpacity="0.95" />
            {[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2, 3, 4].map((c) => {
                const isDark = (r + c) % 3 === 0;
                const letters = 'CROSSWORDWINLUCKPLAY';
                const ch = letters[(r * 5 + c) % letters.length];
                return (
                  <g key={`${r}-${c}`} transform={`translate(${7 + c * 14}, ${7 + r * 14})`}>
                    <rect
                      width="12.5"
                      height="12.5"
                      rx="2"
                      fill={isDark ? '#065f46' : '#e2e8f0'}
                    />
                    {!isDark && (
                      <text
                        x="6.25"
                        y="9.2"
                        fontSize="7"
                        fontWeight="800"
                        textAnchor="middle"
                        fill="#0f172a"
                        fontFamily="sans-serif"
                      >
                        {ch}
                      </text>
                    )}
                  </g>
                );
              })
            )}
          </g>
        );
      case 'dots': // Bingo / Set for Life
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#ffffff" fillOpacity="0.95" />
            <text x="42" y="13" fontSize="8.5" fontWeight="900" textAnchor="middle" fill={ticket.gradTo} fontFamily="sans-serif" letterSpacing="2">
              {ticket.id === 'bingo-3' ? 'B I N G O' : 'PLAY AREA'}
            </text>
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3, 4].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={6 + c * 14.5}
                  y={18 + r * 15}
                  width="12.5"
                  height="12.5"
                  rx="3"
                  fill={(r === 1 && c === 2) || (r === 2 && c === 1) ? ticket.gradFrom : '#e2e8f0'}
                />
              ))
            )}
          </g>
        );
      case 'stars': // Cash For Life
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="42" y="20" fontSize="7.5" fontWeight="800" textAnchor="middle" fill="#92400e" fontFamily="sans-serif">
              YOUR SYMBOLS
            </text>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${12 + i * 24}, 30)`}>
                <circle cx="9" cy="9" r="9" fill="#d97706" />
                <text x="9" y="12.5" fontSize="10" fontWeight="900" textAnchor="middle" fill="#ffffff">$</text>
              </g>
            ))}
            <rect x="10" y="57" width="64" height="17" rx="8.5" fill="#d97706" />
            <text x="42" y="68.5" fontSize="8" fontWeight="800" textAnchor="middle" fill="#ffffff" fontFamily="sans-serif">
              1 IN {ticket.overallOdds.toFixed(2)}
            </text>
          </g>
        );
      default: // Lucky 7s / Gold Rush
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="2" strokeDasharray="4 2" />
            <text x="42" y="22" fontSize="8" fontWeight="900" textAnchor="middle" fill="#334155" fontFamily="sans-serif">
              {ticket.id === 'lucky-7s-2' ? 'MATCH 3' : 'SCRATCH HERE'}
            </text>
            <g transform="translate(9, 32)">
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${i * 23}, 0)`}>
                  <rect width="20" height="28" rx="4" fill="#ffffff" />
                  <text x="10" y="20" fontSize="16" fontWeight="900" textAnchor="middle" fill={ticket.gradFrom} fontFamily="sans-serif">
                    {ticket.id === 'lucky-7s-2' ? '7' : '$'}
                  </text>
                </g>
              ))}
            </g>
            <text x="42" y="75" fontSize="8" fontWeight="700" textAnchor="middle" fill="#475569" fontFamily="sans-serif">
              1 in {ticket.overallOdds.toFixed(2)} odds
            </text>
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 280 120"
      className="w-full h-auto rounded-2xl shadow-sm"
      role="img"
      aria-label={`${ticket.name} $${ticket.price} instant ticket illustration`}
    >
      <defs>
        <linearGradient id={`grad-${ticket.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={ticket.gradFrom} />
          <stop offset="100%" stopColor={ticket.gradTo} />
        </linearGradient>
      </defs>
      {/* Ticket base */}
      <rect x="0" y="0" width="280" height="120" rx="14" fill={`url(#grad-${ticket.id})`} />
      {/* Subtle ticket notches */}
      <circle cx="0" cy="60" r="9" fill="#f8fafc" />
      <circle cx="280" cy="60" r="9" fill="#f8fafc" />
      {/* Left label area */}
      <rect x="16" y="16" width="152" height="88" rx="10" fill="rgba(255,255,255,0.12)" />
      <text x="26" y="42" fill="#ffffff" fontSize="16" fontWeight="800" fontFamily="sans-serif">
        {ticket.name}
      </text>
      <text x="26" y="61" fill="rgba(255,255,255,0.92)" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        TOP PRIZE: {ticket.topPrizeLabel}
      </text>
      <rect x="26" y="74" width="60" height="20" rx="10" fill="rgba(255,255,255,0.22)" />
      <text x="56" y="88" fill="#ffffff" fontSize="10.5" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
        ${ticket.price} PLAY
      </text>
      <text x="94" y="88" fill="rgba(255,255,255,0.85)" fontSize="8.5" fontWeight="600" fontFamily="sans-serif">
        INSTANT
      </text>
      {/* Right game-specific play area */}
      {renderPlayArea()}
    </svg>
  );
}

function InstantTicketsTab() {
  const [sortBy, setSortBy] = useState('odds'); // 'odds' | 'price' | 'remaining'

  const sortedTickets = useMemo(() => {
    const list = [...INSTANT_TICKETS];
    if (sortBy === 'odds') return list.sort((a, b) => a.overallOdds - b.overallOdds);
    if (sortBy === 'price') return list.sort((a, b) => a.price - b.price);
    return list.sort((a, b) => b.topPrizesRemaining - a.topPrizesRemaining);
  }, [sortBy]);

  const bestOddsTicket = [...INSTANT_TICKETS].sort((a, b) => a.overallOdds - b.overallOdds)[0];

  return (
    <div className="space-y-8">
      {/* Intro & disclaimer */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Small Instant Tickets Comparison
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              Compare popular $2–$5 Canadian-style scratch tickets by overall prize odds and remaining top prizes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'odds', label: 'Best Odds First' },
              { id: 'price', label: 'Lowest Price' },
              { id: 'remaining', label: 'Most Top Prizes Left' }
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSortBy(opt.id)}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  sortBy === opt.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p>
            <strong>Sample Data &amp; Illustration:</strong> Ticket artwork and remaining-prize counts are
            illustrative examples for comparison. Always verify live remaining prizes on your official
            provincial lottery website before purchasing.
          </p>
        </div>
      </section>

      {/* Comparison Bar Chart: Which Instant Ticket Wins Most Often? */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            Which Instant Lottery Usually Wins a Prize Most Often?
          </h3>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Top Odds: {bestOddsTicket.name} (1 in {bestOddsTicket.overallOdds.toFixed(2)})
          </span>
        </div>

        <div className="space-y-3">
          {[...INSTANT_TICKETS]
            .sort((a, b) => a.overallOdds - b.overallOdds)
            .map((t) => {
              const winChancePct = (1 / t.overallOdds) * 100;
              const barWidth = Math.max(15, (winChancePct / 35) * 100);
              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-900">
                      {t.name} <span className="text-xs font-normal text-slate-500">(${t.price})</span>
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-semibold text-slate-800">
                      {winChancePct.toFixed(1)}%{' '}
                      <span className="text-slate-400 font-normal">(1 in {t.overallOdds.toFixed(2)})</span>
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${t.barColor}`}
                      style={{ width: `${Math.min(100, barWidth)}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
        <p className="text-[11px] text-slate-400">
          Note: Overall odds include break-even prizes (winning back your ticket price) and free plays.
        </p>
      </section>

      {/* Instant Ticket Cards with Inline SVG Images */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedTickets.map((ticket) => {
          const isBestOdds = ticket.id === bestOddsTicket.id;
          return (
            <div
              key={ticket.id}
              className={`bg-white rounded-3xl p-5 border transition-all flex flex-col justify-between ${
                isBestOdds
                  ? 'ring-2 ring-emerald-500 border-emerald-500 shadow-md'
                  : 'border-slate-200/90 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="space-y-4">
                <ScratchTicketVisual ticket={ticket} />

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{ticket.name}</h3>
                    <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${ticket.badgeClass}`}>
                      {ticket.tag}
                    </span>
                  </div>
                  <span className="text-lg font-extrabold text-slate-900">${ticket.price}</span>
                </div>

                <div className="space-y-2 text-sm pt-2 border-t border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Overall Any-Prize Odds</span>
                    <span className="font-semibold text-emerald-700">1 in {ticket.overallOdds.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Win Rate (%)</span>
                    <span className="font-semibold text-slate-900">{((1 / ticket.overallOdds) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Top Prizes Remaining</span>
                    <span className="font-semibold text-slate-900">
                      {ticket.topPrizesRemaining} of {ticket.topPrizesTotal}
                    </span>
                  </div>
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Est. Tickets Remaining</span>
                      <span>{ticket.ticketsLeftPct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${ticket.barColor}`}
                        style={{ width: `${ticket.ticketsLeftPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Illustrative design</span>
                <a
                  href="https://www.olg.ca/en/lottery/play-instant-games.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                >
                  Official Ticket Image
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('compare'); // 'compare' | 'instant' | 'lab'
  const [selectedGoal, setSelectedGoal] = useState('all');
  const [budget, setBudget] = useState(6);
  const [openAccordion, setOpenAccordion] = useState('odds-scale');

  // Compute dynamic metrics for the current budget
  const gamesWithStats = useMemo(() => {
    return LOTTERY_GAMES.map((game) => ({
      ...game,
      stats: calculateOddsForBudget(game, budget)
    }));
  }, [budget]);

  // Determine the winning game ID for the active goal filter
  const winnerGameId = useMemo(() => {
    if (selectedGoal === 'small-win') {
      return [...gamesWithStats].sort(
        (a, b) => b.stats.anyPrizePercent - a.stats.anyPrizePercent
      )[0].id;
    }
    if (selectedGoal === 'top-prize') {
      return [...gamesWithStats].sort(
        (a, b) => b.stats.topPrizeProb - a.stats.topPrizeProb
      )[0].id;
    }
    if (selectedGoal === 'biggest-jackpot') {
      return 'lotto-max';
    }
    return null;
  }, [selectedGoal, gamesWithStats]);

  // Sort cards cleanly so the "Best Fit" rises to the top when filtered
  const displayedGames = useMemo(() => {
    const list = [...gamesWithStats];
    if (selectedGoal === 'small-win') {
      return list.sort((a, b) => b.stats.anyPrizePercent - a.stats.anyPrizePercent);
    }
    if (selectedGoal === 'top-prize') {
      return list.sort((a, b) => b.stats.topPrizeProb - a.stats.topPrizeProb);
    }
    if (selectedGoal === 'biggest-jackpot') {
      return list.sort((a, b) => a.maxJackpotRank - b.maxJackpotRank);
    }
    return list;
  }, [selectedGoal, gamesWithStats]);

  const maxAnyPrizePercent = Math.max(
    ...gamesWithStats.map((g) => g.stats.anyPrizePercent)
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 leading-none">
                lottery<span className="text-indigo-600">Comparison</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Clear, honest Canadian lottery odds — Big Win vs. Small Win
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Dec 2026
            </span>
          </div>
        </div>

        {/* Section Switcher Tabs */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-inner">
            <button
              onClick={() => setActiveTab('compare')}
              className={`group flex items-center justify-center sm:justify-start gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                activeTab === 'compare'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20 scale-[1.01]'
                  : 'bg-white text-slate-800 border-slate-200/90 hover:border-slate-400 hover:shadow-sm'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'compare'
                    ? 'bg-white/15 text-white'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                }`}
              >
                <Scale className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold leading-tight">
                  Compare Games
                </div>
                <div
                  className={`text-[11px] font-medium truncate mt-0.5 ${
                    activeTab === 'compare' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Big Win vs. Small Win odds
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('instant')}
              className={`group flex items-center justify-center sm:justify-start gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                activeTab === 'instant'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/25 scale-[1.01]'
                  : 'bg-white text-slate-800 border-slate-200/90 hover:border-emerald-300 hover:shadow-sm'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'instant'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100'
                }`}
              >
                <Ticket className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold leading-tight">
                  Instant Tickets
                </div>
                <div
                  className={`text-[11px] font-medium truncate mt-0.5 ${
                    activeTab === 'instant' ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  $2–$5 scratch ticket odds
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('lab')}
              className={`group flex items-center justify-center sm:justify-start gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                activeTab === 'lab'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/25 scale-[1.01]'
                  : 'bg-white text-slate-800 border-slate-200/90 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'lab'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-extrabold leading-tight">
                  Statistical Lab
                </div>
                <div
                  className={`text-[11px] font-medium truncate mt-0.5 ${
                    activeTab === 'lab' ? 'text-indigo-100' : 'text-slate-500'
                  }`}
                >
                  10 stats &amp; Quick Pick tool
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {activeTab === 'instant' ? (
          <InstantTicketsTab />
        ) : activeTab === 'lab' ? (
          <StatisticalAnalysisLab />
        ) : (
          <>
        {/* Welcoming Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-lg">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-indigo-200 border border-white/15 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              100% Free &amp; Independent Guide
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Which Canadian lottery gives you the best chance?
            </h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              We turn confusing lottery math into plain English. Compare Canada’s three national draw games side by side—whether you’re aiming for a life-changing jackpot or just a fun small win.
            </p>
          </div>

          {/* Quick-Glance Summary Pills */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 mt-7 pt-6 border-t border-white/10">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-xs font-medium text-indigo-300">Biggest Jackpot</div>
              <div className="text-base font-bold text-white mt-0.5">LOTTO MAX ($90M)</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-xs font-medium text-emerald-300">Best Top-Prize Odds</div>
              <div className="text-base font-bold text-white mt-0.5">Daily Grand (1 in 13.3M)</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-xs font-medium text-amber-300">Two Ways to Win</div>
              <div className="text-base font-bold text-white mt-0.5">LOTTO 6/49 ($5M + Gold)</div>
            </div>
          </div>
        </section>

        {/* Goal Filter Pills */}
        <section className="space-y-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Step 1: Pick your goal
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Tap a button below and we’ll highlight the best mathematical fit for you.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {GOAL_FILTERS.map((filter) => {
              const Icon = filter.icon;
              const isActive = selectedGoal === filter.id;
              return (
                <button
                  key={filter.id}
                  onClick={() => setSelectedGoal(filter.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{filter.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive "Same Dollar" Budget Slider */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                <DollarSign className="w-3.5 h-3.5" />
                Step 2: Same-Dollar Comparison
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                If you spend <span className="text-indigo-600">${budget}</span> on a single draw
              </h3>
            </div>

            {/* Quick Pill Selectors */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {BUDGET_OPTIONS.map((amount) => (
                <button
                  key={amount}
                  onClick={() => setBudget(amount)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    budget === amount
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  ${amount}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <input
              type="range"
              min={6}
              max={30}
              step={6}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              aria-label="Select lottery budget in Canadian dollars"
              className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs font-semibold text-slate-400 px-0.5">
              {BUDGET_OPTIONS.map((amt) => (
                <span key={amt}>${amt}</span>
              ))}
            </div>
          </div>

          {/* Visual Bar Chart: Chance of Winning ANY Prize (%) */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Your Chance of Winning ANY Prize with ${budget}
              </h4>
              <span className="text-xs font-medium text-slate-500">Longer bar = better small-win odds</span>
            </div>

            <div className="space-y-4">
              {gamesWithStats.map((game) => {
                const barWidth = Math.max(
                  8,
                  (game.stats.anyPrizePercent / Math.max(maxAnyPrizePercent, 1)) * 100
                );
                const isBestAny = winnerGameId === game.id && selectedGoal === 'small-win';
                return (
                  <div key={game.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{game.name}</span>
                        <span className="text-xs font-medium text-slate-500">
                          ({game.stats.plays} {game.stats.plays === 1 ? 'play' : 'plays'})
                        </span>
                        {isBestAny && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            Best Fit
                          </span>
                        )}
                      </div>
                      <div className="text-right font-mono text-sm font-bold text-slate-900">
                        {game.stats.anyPrizePercent.toFixed(1)}%{' '}
                        <span className="text-xs text-slate-500 font-normal">
                          (1 in {game.stats.anyPrizeOneIn.toFixed(1)})
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${game.barColor}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Calculated using independent play probability: 1 − (1 − 1/odds)<sup>plays</sup>.
              Most small wins are free plays or modest cash prizes.
            </p>
          </div>
        </section>

        {/* Game Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {displayedGames.map((game) => {
            const isWinner = winnerGameId === game.id;
            return (
              <div
                key={game.id}
                className={`relative bg-white rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between ${
                  isWinner
                    ? `ring-2 shadow-md ${game.ringClass}`
                    : 'border-slate-200/90 shadow-sm hover:shadow-md'
                }`}
              >
                {isWinner && (
                  <div className="absolute -top-3 left-5 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Best Fit
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{game.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {game.drawDays}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${game.badgeClass}`}
                    >
                      ${game.pricePerPlay} / play
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 mb-5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Top Prize
                    </div>
                    <div className="text-lg font-bold text-slate-900 mt-0.5">
                      {game.topPrizeLabel}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{game.topPrizeSub}</p>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-500">With ${budget}</span>
                      <span className="font-semibold text-slate-900">
                        {game.stats.plays} {game.stats.plays === 1 ? 'play' : 'plays'}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-500">Top-Prize Odds</span>
                      <span className="font-semibold text-slate-900">
                        1 in {formatOneIn(game.stats.topPrizeOneIn)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-500">Any-Prize Chance</span>
                      <span className="font-semibold text-emerald-700">
                        {game.stats.anyPrizePercent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="text-xs text-slate-500">{game.playStructure}</div>
                  <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    Best for: {game.bestFor}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Side-by-Side Comparison Table */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              Side-by-Side Baseline Comparison (Single Play)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Official baseline odds per single ticket play in Canada (2026 rules).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                  <th className="py-3.5 px-6">Game</th>
                  <th className="py-3.5 px-4">Price / Play</th>
                  <th className="py-3.5 px-4">Draw Days</th>
                  <th className="py-3.5 px-4">Top Prize</th>
                  <th className="py-3.5 px-4">Top-Prize Odds</th>
                  <th className="py-3.5 px-4">Any-Prize Odds</th>
                  <th className="py-3.5 px-6">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {LOTTERY_GAMES.map((game) => (
                  <tr key={game.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900 whitespace-nowrap">
                      {game.name}
                    </td>
                    <td className="py-4 px-4 text-slate-700">${game.pricePerPlay}</td>
                    <td className="py-4 px-4 text-slate-600 whitespace-nowrap">{game.drawDays}</td>
                    <td className="py-4 px-4 text-slate-700">{game.topPrizeLabel}</td>
                    <td className="py-4 px-4 font-mono text-xs sm:text-sm text-slate-800 whitespace-nowrap">
                      1 in {game.topPrizeOdds.toLocaleString('en-CA')}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs sm:text-sm text-emerald-700 font-semibold whitespace-nowrap">
                      1 in {game.anyPrizeOdds}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${game.badgeClass}`}
                      >
                        {game.bestFor}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Plain-English Odds Translator */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Plain-English Odds Translator
            </h3>
          </div>

          <div className="space-y-3">
            {PLAIN_ENGLISH_ITEMS.map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-slate-900">
                      {item.title}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
          </>
        )}
      </main>

      {/* Legal & Responsible Gambling Footer */}
      <footer className="mt-12 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                Independent Information &amp; Responsible Gambling
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Independent informational site. Not affiliated with or endorsed by OLG,
                Loto-Québec, BCLC, ALC, or WCLC. No tickets are sold here.
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                No combination or past result predicts future winning numbers. Play
                responsibly. Legal age is 19+ in most provinces (18+ in AB, MB, QC).
                Support:{' '}
                <a
                  href="https://www.connexontario.ca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-600 hover:underline"
                >
                  ConnexOntario (1-866-531-2600)
                </a>
                .
              </p>
            </div>

            <div className="space-y-2 shrink-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Official Provincial Lotteries
              </div>
              <div className="flex flex-wrap gap-2">
                {OFFICIAL_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    {link.name}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
            <span>© 2026 lotteryComparison. Educational &amp; comparison purposes only.</span>
            <span>Game rules &amp; jackpots subject to official operator updates.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}