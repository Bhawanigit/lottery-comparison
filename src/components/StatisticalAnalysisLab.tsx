import React, { useState, useMemo, useEffect } from 'react';
import {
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
  Bookmark,
  BookmarkCheck,
  Trash2,
  X,
  Clover,
  Sparkles
} from 'lucide-react';
import {
  LAB_GAMES,
  SAMPLE_DATASETS,
  combinations,
  getMaxConsecutiveRun,
  computeGameStats,
  buildLineSignature,
  loadSavedPicks,
  persistSavedPicks,
  mergeOfficialDrawsWithSample,
  type LabGameId,
  type NumberFreqItem,
  type GeneratedLine,
  type SavedPickLine,
  type LiveLotterySnapshot
} from '../data/lotteryData';

type OddEvenFilter = 'any' | 'balanced';
type HighLowFilter = 'any' | 'balanced';
type ConsecFilter = 'any' | 'allow' | 'avoid';
type TempFilter = 'any' | 'hot' | 'cold';
type QuickPickPreset = 'balanced' | 'anti-birthday' | 'hot-cold' | 'random';

interface StatisticalAnalysisLabProps {
  liveSnapshot: LiveLotterySnapshot | null;
}

export default function StatisticalAnalysisLab({ liveSnapshot }: StatisticalAnalysisLabProps) {
  const [selectedLabGameId, setSelectedLabGameId] = useState<LabGameId>('lotto-max');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHeatmapNum, setSelectedHeatmapNum] = useState<NumberFreqItem | null>(null);

  // Combination Generator state
  const [genLines, setGenLines] = useState<number>(5);
  const [oeFilter, setOeFilter] = useState<OddEvenFilter>('any');
  const [hlFilter, setHlFilter] = useState<HighLowFilter>('any');
  const [consecFilter, setConsecFilter] = useState<ConsecFilter>('any');
  const [tempFilter, setTempFilter] = useState<TempFilter>('any');
  const [generatedLines, setGeneratedLines] = useState<GeneratedLine[]>([]);
  const [copiedGenerated, setCopiedGenerated] = useState(false);

  // Local Saved Favorites state
  const [savedPicks, setSavedPicks] = useState<SavedPickLine[]>(() => loadSavedPicks());
  const [savedFilterScope, setSavedFilterScope] = useState<'all' | 'current'>('all');
  const [copiedSavedId, setCopiedSavedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    persistSavedPicks(savedPicks);
  }, [savedPicks]);

  const gameConfig = LAB_GAMES[selectedLabGameId];
  const liveGame = liveSnapshot?.games?.[selectedLabGameId];

  const { mergedDraws: draws, officialCount } = useMemo(
    () =>
      mergeOfficialDrawsWithSample(
        gameConfig,
        liveGame,
        SAMPLE_DATASETS[selectedLabGameId]
      ),
    [gameConfig, liveGame, selectedLabGameId]
  );

  const midpoint = Math.floor(gameConfig.pool / 2);

  const stats = useMemo(
    () => computeGameStats(gameConfig, draws),
    [gameConfig, draws]
  );

  // Exact combinatorial odds (single line vs per-play)
  const mainCombos = combinations(gameConfig.pool, gameConfig.pick);
  const singleLineJackpotCombos = gameConfig.bonusPool
    ? mainCombos * gameConfig.bonusPool
    : mainCombos;
  const perPlayJackpotCombos = Math.round(singleLineJackpotCombos / gameConfig.linesPerPlay);

  const savedSignatures = useMemo(
    () => new Set(savedPicks.map((item) => item.signature)),
    [savedPicks]
  );

  const visibleSavedPicks = useMemo(() => {
    if (savedFilterScope === 'current') {
      return savedPicks.filter((item) => item.gameId === selectedLabGameId);
    }
    return savedPicks;
  }, [savedPicks, savedFilterScope, selectedLabGameId]);

  const currentGameSavedCount = useMemo(
    () => savedPicks.filter((item) => item.gameId === selectedLabGameId).length,
    [savedPicks, selectedLabGameId]
  );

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

  const handleSelectGame = (gameId: LabGameId) => {
    setSelectedLabGameId(gameId);
    setSelectedHeatmapNum(null);
    setGeneratedLines([]);
    setCopiedGenerated(false);
  };

  const handleGenerate = () => {
    const hotArr = stats.hotNumbers.map((h) => h.number);
    const coldArr = stats.coldNumbers.map((c) => c.number);
    const results: GeneratedLine[] = [];

    for (let i = 0; i < genLines; i++) {
      let bestLine: number[] | null = null;
      for (let attempt = 0; attempt < 250; attempt++) {
        const picked = new Set<number>();
        if (tempFilter === 'hot') {
          picked.add(hotArr[Math.floor(Math.random() * hotArr.length)]);
        } else if (tempFilter === 'cold') {
          picked.add(coldArr[Math.floor(Math.random() * coldArr.length)]);
        }

        while (picked.size < gameConfig.pick) {
          picked.add(Math.floor(Math.random() * gameConfig.pool) + 1);
        }
        const sorted = Array.from(picked).sort((a, b) => a - b);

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

      if (!bestLine) {
        const picked = new Set<number>();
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
        signature: buildLineSignature(selectedLabGameId, bestLine, bonus),
        numbers: bestLine,
        bonus,
        oddEven: `${oddCount}O / ${gameConfig.pick - oddCount}E`,
        highLow: `${lowCount}L / ${gameConfig.pick - lowCount}H`,
        sum: bestLine.reduce((a, b) => a + b, 0),
        presetLabel: 'Custom Filter'
      });
    }

    setGeneratedLines(results);
    setCopiedGenerated(false);
  };

  const handleQuickPickPreset = (preset: QuickPickPreset) => {
    const hotArr = stats.hotNumbers.map((h) => h.number);
    const coldArr = stats.coldNumbers.map((c) => c.number);
    let bestLine: number[] | null = null;

    const presetLabels: Record<QuickPickPreset, string> = {
      balanced: 'Balanced Mix',
      'anti-birthday': 'Split-Pot Guard (>31)',
      'hot-cold': 'Hot + Cold Mix',
      random: 'Pure Random'
    };

    for (let attempt = 0; attempt < 300; attempt++) {
      const picked = new Set<number>();
      if (preset === 'hot-cold') {
        picked.add(hotArr[Math.floor(Math.random() * hotArr.length)]);
        picked.add(coldArr[Math.floor(Math.random() * coldArr.length)]);
      } else if (preset === 'anti-birthday') {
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
      const picked = new Set<number>();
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
        signature: buildLineSignature(selectedLabGameId, bestLine, bonus),
        numbers: bestLine,
        bonus,
        oddEven: `${oddCount}O / ${gameConfig.pick - oddCount}E`,
        highLow: `${lowCount}L / ${gameConfig.pick - lowCount}H`,
        sum: bestLine.reduce((a, b) => a + b, 0),
        presetLabel: presetLabels[preset]
      }
    ]);
    setCopiedGenerated(false);
  };

  const handleCopyGenerated = () => {
    if (generatedLines.length === 0) return;
    const text = generatedLines
      .map(
        (line) =>
          `${gameConfig.name} #${line.id}: ${line.numbers.join(', ')}${
            line.bonus ? ` + GN ${line.bonus}` : ''
          }`
      )
      .join('\n');
    navigator.clipboard?.writeText(text);
    setCopiedGenerated(true);
    setTimeout(() => setCopiedGenerated(false), 2000);
  };

  const handleToggleSaveLine = (line: GeneratedLine) => {
    setSavedPicks((prev) => {
      const exists = prev.some((item) => item.signature === line.signature);
      if (exists) {
        return prev.filter((item) => item.signature !== line.signature);
      }
      const newEntry: SavedPickLine = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        signature: line.signature,
        gameId: selectedLabGameId,
        gameName: gameConfig.name,
        numbers: line.numbers,
        bonus: line.bonus,
        oddEven: line.oddEven,
        highLow: line.highLow,
        sum: line.sum,
        presetLabel: line.presetLabel,
        savedAt: new Date().toISOString()
      };
      return [newEntry, ...prev];
    });
    setConfirmClearAll(false);
  };

  const handleRemoveSaved = (id: string) => {
    setSavedPicks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCopySingleSaved = (item: SavedPickLine) => {
    const text = `${item.gameName}: ${item.numbers.join(', ')}${
      item.bonus ? ` + GN ${item.bonus}` : ''
    }`;
    navigator.clipboard?.writeText(text);
    setCopiedSavedId(item.id);
    setTimeout(() => setCopiedSavedId(null), 1800);
  };

  const handleCopyAllSaved = () => {
    if (visibleSavedPicks.length === 0) return;
    const text = visibleSavedPicks
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.gameName}: ${item.numbers.join(', ')}${
            item.bonus ? ` + GN ${item.bonus}` : ''
          }`
      )
      .join('\n');
    navigator.clipboard?.writeText(text);
    setCopiedSavedId('__all__');
    setTimeout(() => setCopiedSavedId(null), 1800);
  };

  const handleClearSaved = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    if (savedFilterScope === 'current') {
      setSavedPicks((prev) => prev.filter((item) => item.gameId !== selectedLabGameId));
    } else {
      setSavedPicks([]);
    }
    setConfirmClearAll(false);
  };

  return (
    <div className="space-y-8">
      {/* Lab Header & Game Switcher */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Statistical Analysis Lab
            </h1>
            <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
              Explore all 10 historical statistics, 2026 combinatorial probabilities, and a Quick Pick
              generator across 64 deterministic sample draws.
            </p>
          </div>

          <div
            role="group"
            aria-label="Select lottery game for statistical analysis"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 self-start lg:self-auto"
          >
            {(Object.values(LAB_GAMES) as (typeof LAB_GAMES)[LabGameId][]).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleSelectGame(g.id)}
                aria-pressed={selectedLabGameId === g.id}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  selectedLabGameId === g.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Honest Sample / Live Data Disclaimer */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs sm:text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p className="leading-relaxed">
            {officialCount > 0 ? (
              <>
                <strong>Live + Sample Exploration Set:</strong> Includes{' '}
                <strong>{officialCount} recent official {gameConfig.name} draws</strong> refreshed
                via Google Search merged with deterministic sample history (64 draws total).
                Historical frequencies, hot/cold rankings, and generated combinations{' '}
                <strong>do not predict</strong> or improve future winning chances.
              </>
            ) : (
              <>
                <strong>Demo &amp; Exploration Only:</strong> Built-in draw history uses a
                deterministic <strong>simulated sample dataset (64 draws per game)</strong> for
                interactive demonstration. Click <strong>Refresh Live Data</strong> above to pull
                recent official draws. Historical frequencies and generated combinations{' '}
                <strong>do not predict</strong> or improve future winning chances.
              </>
            )}
          </p>
        </div>
      </section>

      {/* 10. Mathematical Winning Probability */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-600 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">
            10. Mathematical Winning Probability — {gameConfig.label}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="pb-4 md:pb-0 md:pr-6">
            <div className="text-xs font-medium text-slate-500">Combinatorial Formula</div>
            <div className="mt-1.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
              C({gameConfig.pool}, {gameConfig.pick})
              {gameConfig.bonusPool ? ` × ${gameConfig.bonusPool}` : ''}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {gameConfig.officialJackpotNote}
            </p>
          </div>

          <div className="py-4 md:py-0 md:px-6">
            <div className="text-xs font-medium text-indigo-600">
              {gameConfig.linesPerPlay > 1
                ? `Exact Jackpot Odds (Per $${gameConfig.pricePerPlay} Play · ${gameConfig.linesPerPlay} Lines)`
                : 'Exact Jackpot Odds (Per Single Play)'}
            </div>
            <div className="mt-1.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
              1 in {perPlayJackpotCombos.toLocaleString('en-CA')}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {gameConfig.linesPerPlay > 1
                ? `Single line: 1 in ${singleLineJackpotCombos.toLocaleString('en-CA')}. Every combination has equal probability.`
                : 'Every single combination has this exact probability.'}
            </p>
          </div>

          <div className="pt-4 md:pt-0 md:pl-6">
            <div className="text-xs font-medium text-emerald-700">Overall Any-Prize Odds</div>
            <div className="mt-1.5 font-mono text-lg font-bold text-emerald-700 tabular-nums">
              {gameConfig.anyPrizeOdds}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Includes free plays &amp; lower-tier cash prizes.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Historical Number Frequency Heatmap */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 shrink-0" />
            <h2 className="text-lg font-bold text-slate-900">
              1. Historical Number Frequency (1–{gameConfig.pool} · 64 Sample Draws)
            </h2>
          </div>
          {selectedHeatmapNum ? (
            <div className="text-xs font-medium text-indigo-700 font-mono tabular-nums">
              #{selectedHeatmapNum.number} · drawn {selectedHeatmapNum.count}× · last seen{' '}
              {selectedHeatmapNum.overdue === 0
                ? 'most recent draw'
                : `${selectedHeatmapNum.overdue} draws ago`}
            </div>
          ) : (
            <span className="text-xs text-slate-500">Select any number to inspect details</span>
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
                ? 'bg-emerald-100 text-emerald-950 border-emerald-200'
                : ratio > 0.25
                ? 'bg-slate-100 text-slate-800 border-slate-200'
                : 'bg-sky-50 text-sky-900 border-sky-200';
            const isSelected = selectedHeatmapNum?.number === item.number;

            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setSelectedHeatmapNum(item)}
                aria-pressed={isSelected}
                className={`p-2 rounded-lg border text-center transition-transform duration-150 cursor-pointer font-mono tabular-nums ${bgClass} ${
                  isSelected ? 'ring-2 ring-indigo-600 scale-105' : 'hover:scale-105'
                }`}
              >
                <div className="text-sm font-bold leading-none">{item.number}</div>
                <div className="text-[11px] opacity-85 mt-1">{item.count}×</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-sky-50 border border-sky-200" /> Less frequent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-emerald-100 border border-emerald-200" /> Average+
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-emerald-600" /> Most frequent
          </span>
        </div>
      </section>

      {/* 2. Hot & Cold + 3. Overdue Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500 shrink-0" />
            <span>2. Hot &amp; Cold Numbers</span>
          </h2>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-orange-700 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Top 6 Hot (Most Frequent)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {stats.hotNumbers.map((h) => (
                <div
                  key={h.number}
                  className="py-2.5 px-2 rounded-lg bg-orange-50 text-center font-mono tabular-nums"
                >
                  <div className="text-sm font-bold text-orange-900">#{h.number}</div>
                  <div className="text-[11px] text-orange-700 mt-0.5">{h.count}×</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-sky-700 flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5" /> Bottom 6 Cold (Least Frequent)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {stats.coldNumbers.map((c) => (
                <div
                  key={c.number}
                  className="py-2.5 px-2 rounded-lg bg-sky-50 text-center font-mono tabular-nums"
                >
                  <div className="text-sm font-bold text-sky-900">#{c.number}</div>
                  <div className="text-[11px] text-sky-700 mt-0.5">{c.count}×</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>3. Overdue Number Tracking (Longest Drought)</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {stats.overdueList.map((item) => (
              <div
                key={item.number}
                className="px-3 py-2.5 rounded-lg bg-slate-50 flex items-center justify-between"
              >
                <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-mono font-bold text-sm text-slate-900 tabular-nums">
                  {item.number}
                </span>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-sm font-bold text-slate-900">{item.overdue}</div>
                  <div className="text-[11px] font-sans text-slate-500">draws ago</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Top Recurring Pairs & Triples */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600 shrink-0" />
          <span>4. Top Recurring Pairs &amp; Triples</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">Top 2-Number Pairs</div>
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {stats.topPairs.map((pair, idx) => (
                <div key={idx} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    {pair.numbers.map((n) => (
                      <span
                        key={n}
                        className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-800 flex items-center justify-center text-xs font-bold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-mono font-medium text-slate-600 tabular-nums">
                    Seen {pair.count}×
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">Top 3-Number Triples</div>
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {stats.topTriples.map((triple, idx) => (
                <div key={idx} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    {triple.numbers.map((n) => (
                      <span
                        key={n}
                        className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center text-xs font-bold"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-mono font-medium text-slate-600 tabular-nums">
                    Seen {triple.count}×
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Odd/Even + 6. High/Low + 7. Consecutive Numbers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">5. Odd / Even Distribution</h2>
          <div className="space-y-3">
            {stats.oddEvenList.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{row.label}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {row.count} ({row.percent.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            6. High / Low Distribution (Midpoint: {midpoint})
          </h2>
          <div className="space-y-3">
            {stats.highLowList.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>{row.label}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {row.count} ({row.percent.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">7. Consecutive Numbers</h2>
          <div className="space-y-3">
            {[
              {
                label: 'No consecutive numbers',
                count: stats.consecutiveStats.none,
                color: 'bg-slate-700'
              },
              {
                label: 'Contains consecutive pair',
                count: stats.consecutiveStats.pair,
                color: 'bg-amber-600'
              },
              {
                label: 'Contains triple+ sequence',
                count: stats.consecutiveStats.triplePlus,
                color: 'bg-rose-600'
              }
            ].map((row) => {
              const pct = (row.count / draws.length) * 100;
              return (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{row.label}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {row.count} ({pct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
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

      {/* 9. Highlighted Good-Luck Quick Pick & Exploration Generator + Saved Local Favorites */}
      <section
        id="quick-pick-generator"
        className="scroll-mt-24 rounded-2xl overflow-hidden border-2 border-amber-300/90 bg-white shadow-lg shadow-amber-900/5"
      >
        {/* Celebratory Lucky Draw Header Band */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 px-6 sm:px-7 py-6 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Clover className="w-4 h-4 shrink-0" />
                <span>Good Luck Number Studio · {gameConfig.name}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                <span>9. Quick Pick &amp; Exploration Generator</span>
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/85">
                Spin fresh lucky lines for fun — every single combination shares the exact same odds
                (
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  1 in {singleLineJackpotCombos.toLocaleString('en-CA')}
                </span>
                ).
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-sm font-bold shadow-md shadow-amber-500/25 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  Generate {genLines} Lucky {genLines === 1 ? 'Line' : 'Lines'}
                </span>
              </button>
              {generatedLines.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyGenerated}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedGenerated ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copiedGenerated ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Lucky Workspace Body */}
        <div className="p-6 sm:p-7 space-y-6 bg-gradient-to-b from-amber-50/40 via-white to-white">
          {/* One-Click Smart Presets */}
          <div className="p-4 sm:p-5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Shuffle className="w-3.5 h-3.5 text-emerald-700" />
              <span>One-Click Lucky Quick Pick Presets</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'balanced', label: 'Balanced Odd/Even & High/Low' },
                  { id: 'anti-birthday', label: 'Include >31 (Split-Pot Guard)' },
                  { id: 'hot-cold', label: 'Hot + Cold Mix' },
                  { id: 'random', label: 'Pure Random Quick Pick' }
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleQuickPickPreset(preset.id)}
                  className="px-3.5 py-2 rounded-lg bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 hover:border-emerald-600 text-emerald-950 text-xs font-semibold shadow-2xs transition-all duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Statistical Note:</strong> No pattern increases your chance of winning a draw,
              since every combination has equal odds. However, including numbers{' '}
              <strong>above 31</strong> reduces the risk of splitting a jackpot with players who
              pick birthdays, and choosing <strong>Daily Grand</strong> offers ~2.5× better
              top-prize odds per play than LOTTO MAX.
            </p>
          </div>

          {/* Custom Filter Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Lines</span>
              <select
                value={genLines}
                onChange={(e) => setGenLines(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                {[1, 3, 5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'line' : 'lines'}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Odd / Even</span>
              <select
                value={oeFilter}
                onChange={(e) => setOeFilter(e.target.value as OddEvenFilter)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="any">Any Mix</option>
                <option value="balanced">Balanced</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>High / Low</span>
              <select
                value={hlFilter}
                onChange={(e) => setHlFilter(e.target.value as HighLowFilter)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="any">Any Mix</option>
                <option value="balanced">Balanced</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Consecutive</span>
              <select
                value={consecFilter}
                onChange={(e) => setConsecFilter(e.target.value as ConsecFilter)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="any">Any</option>
                <option value="avoid">Avoid</option>
                <option value="allow">Include Pair</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600 col-span-2 sm:col-span-1">
              <span>Seed Number</span>
              <select
                value={tempFilter}
                onChange={(e) => setTempFilter(e.target.value as TempFilter)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              >
                <option value="any">Random</option>
                <option value="hot">Include Hot</option>
                <option value="cold">Include Cold</option>
              </select>
            </label>
          </div>

          {/* Generated Output or Inviting Lucky Prompt */}
          {generatedLines.length > 0 ? (
            <div className="divide-y divide-amber-100 border-t border-amber-200/70">
              {generatedLines.map((line) => {
                const isSaved = savedSignatures.has(line.signature);
                return (
                  <div
                    key={line.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-amber-700 w-7 tabular-nums">
                        #{line.id}
                      </span>
                      {line.numbers.map((n) => (
                        <span
                          key={n}
                          className="w-9 h-9 rounded-full bg-gradient-to-br from-white via-amber-50 to-amber-100 border border-amber-300 shadow-xs flex items-center justify-center font-mono text-sm font-extrabold text-slate-900 tabular-nums"
                        >
                          {n}
                        </span>
                      ))}
                      {line.bonus !== null && (
                        <span className="px-3 h-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 border border-amber-500 shadow-xs flex items-center justify-center font-mono text-xs font-extrabold text-slate-950 tabular-nums">
                          GN {line.bonus}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 pl-9 md:pl-0">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500 tabular-nums">
                        <span>{line.oddEven}</span>
                        <span aria-hidden="true">·</span>
                        <span>{line.highLow}</span>
                        <span aria-hidden="true">·</span>
                        <span>Sum {line.sum}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleSaveLine(line)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                          isSaved
                            ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-700'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" />
                            Saved
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" />
                            Save
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-7 px-5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-center space-y-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 text-amber-700">
                <Clover className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Ready for a fresh {gameConfig.name} draw?
                </div>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Pick a preset above or spin your custom lucky lines right now, then bookmark your
                  favorites locally in this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Draw My Lucky {gameConfig.name} Lines</span>
              </button>
            </div>
          )}

          {/* Saved Favorite Quick Pick Lines (Local Storage) */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookmarkCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Saved Favorite Lines</span>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  ({savedPicks.length})
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Stored locally in your browser so your favorite Quick Pick combinations stay ready
                between visits.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Filter saved favorite lines"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSavedFilterScope('all');
                    setConfirmClearAll(false);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    savedFilterScope === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({savedPicks.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSavedFilterScope('current');
                    setConfirmClearAll(false);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    savedFilterScope === 'current'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {gameConfig.name} ({currentGameSavedCount})
                </button>
              </div>

              {visibleSavedPicks.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleCopyAllSaved}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedSavedId === '__all__' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedSavedId === '__all__' ? 'Copied All' : 'Copy All'}
                  </button>

                  <button
                    type="button"
                    onClick={handleClearSaved}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      confirmClearAll
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {confirmClearAll ? 'Confirm Clear' : 'Clear'}
                  </button>
                  {confirmClearAll && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {visibleSavedPicks.length > 0 ? (
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {visibleSavedPicks.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">{item.gameName}</span>
                      {item.presetLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.presetLabel}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {item.oddEven} / {item.highLow} / Sum {item.sum}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {item.numbers.map((n) => (
                        <span
                          key={n}
                          className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-mono text-xs font-bold tabular-nums"
                        >
                          {n}
                        </span>
                      ))}
                      {item.bonus !== null && (
                        <span className="px-2 h-7 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center font-mono text-[11px] font-bold text-amber-900 tabular-nums">
                          GN {item.bonus}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={() => handleCopySingleSaved(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {copiedSavedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedSavedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSaved(item.id)}
                      aria-label={`Remove saved ${item.gameName} line`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-5 px-4 rounded-xl bg-slate-50 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                {savedFilterScope === 'current' && savedPicks.length > 0
                  ? `No saved lines for ${gameConfig.name} yet. Switch to All to view your other saved lines.`
                  : 'No favorite lines saved yet. Generate lines above and click Save to keep your picks here.'}
              </span>
              {savedFilterScope === 'current' && savedPicks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSavedFilterScope('all')}
                  className="text-indigo-600 font-semibold hover:underline self-start sm:self-auto cursor-pointer"
                >
                  Show all saved
                </button>
              )}
            </div>
          )}
        </div>
        </div>
      </section>

      {/* 8. Historical Sample Combinations Table */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              8. {officialCount > 0 ? 'Historical Official & Sample Combinations' : 'Historical Sample Combinations'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
              Showing {filteredDraws.length} of {draws.length} draws
              {officialCount > 0 ? ` (${officialCount} official + ${draws.length - officialCount} sample)` : ' (simulated)'}{' '}
              for {gameConfig.label}
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by date or number..."
              aria-label="Filter sample draw history by date or number"
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredDraws.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50/80 text-xs font-semibold text-slate-500 border-b border-slate-200">
                  <th className="py-3 px-6">Draw Date</th>
                  <th className="py-3 px-4">
                    {officialCount > 0 ? 'Winning Numbers' : 'Sample Winning Numbers'}
                  </th>
                  <th className="py-3 px-4">Odd / Even</th>
                  <th className="py-3 px-6 text-right">Sum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredDraws.map((draw) => (
                  <tr
                    key={draw.id}
                    className={`transition-colors ${
                      draw.isOfficial
                        ? 'bg-emerald-50/40 hover:bg-emerald-50/70'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3 px-6 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span>{draw.date}</span>
                        {draw.isOfficial && (
                          <span className="font-sans text-[11px] font-semibold text-emerald-700">
                            · Official
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap font-mono tabular-nums">
                        {draw.numbers.map((n) => (
                          <span
                            key={n}
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                              draw.isOfficial
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 border border-slate-200 text-slate-800'
                            }`}
                          >
                            {n}
                          </span>
                        ))}
                        {draw.bonus !== null && (
                          <span className="px-2 h-7 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[11px] font-bold text-amber-900">
                            GN {draw.bonus}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {draw.oddCount}O / {draw.evenCount}E
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {draw.sum}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-10 px-6 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                No sample draws matched “{searchQuery}”.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                Reset search filter
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
