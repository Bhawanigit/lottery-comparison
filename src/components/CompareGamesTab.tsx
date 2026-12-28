import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Sparkles,
  Scale,
  Info,
  Calendar,
  ChevronDown,
  ChevronUp,
  Award,
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import {
  LOTTERY_GAMES,
  BUDGET_OPTIONS,
  PLAIN_ENGLISH_ITEMS,
  calculateOddsForBudget,
  formatOneIn,
  type GoalFilterId,
  type LiveLotterySnapshot
} from '../data/lotteryData';

const GOAL_FILTERS: { id: GoalFilterId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'all', label: 'All Games', icon: Scale },
  { id: 'small-win', label: 'Best Odds for ANY Prize (Small Win)', icon: Sparkles },
  { id: 'top-prize', label: 'Best Odds for $1M+ (Top Prize)', icon: Award },
  { id: 'biggest-jackpot', label: 'Biggest Jackpot Potential', icon: Trophy }
];

interface CompareGamesTabProps {
  liveSnapshot: LiveLotterySnapshot | null;
}

export default function CompareGamesTab({ liveSnapshot }: CompareGamesTabProps) {
  const [selectedGoal, setSelectedGoal] = useState<GoalFilterId>('all');
  const [budget, setBudget] = useState<number>(6);
  const [openAccordion, setOpenAccordion] = useState<string | null>('odds-scale');

  const gamesWithStats = useMemo(() => {
    return LOTTERY_GAMES.map((game) => {
      const live = liveSnapshot?.games?.[game.id];
      return {
        ...game,
        topPrizeLabel: live?.currentJackpot || game.topPrizeLabel,
        topPrizeSub: live?.jackpotDetails || game.topPrizeSub,
        live,
        stats: calculateOddsForBudget(game, budget)
      };
    });
  }, [budget, liveSnapshot]);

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
    <div className="space-y-10">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 text-white p-7 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl"
        />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-400">
            <span className="text-emerald-400 font-semibold">Verified Dec 2026</span>
            <span aria-hidden="true">·</span>
            <span>100% Free &amp; Independent Guide</span>
            <span aria-hidden="true">·</span>
            <span>No Tickets Sold</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.15] text-white">
            Which Canadian lottery gives you the best chance?
          </h1>

          <p className="text-base sm:text-[17px] text-slate-300 leading-relaxed max-w-2xl">
            We turn confusing lottery math into plain English. Compare Canada’s three national draw
            games side by side—whether you’re aiming for a life-changing jackpot or just a fun small win.
          </p>
        </div>

        {/* Clean 3-column summary strip separated by hairline divider */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/10">
          <div>
            <div className="text-xs font-medium text-slate-400">
              {liveSnapshot ? 'Current Est. Jackpot' : 'Biggest Jackpot'}
            </div>
            <div className="mt-1 flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-bold text-white">LOTTO MAX</span>
              <span className="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                {liveSnapshot?.games['lotto-max']?.currentJackpot || 'Up to $90M'}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400">Best Top-Prize Odds</div>
            <div className="mt-1 flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-bold text-white">Daily Grand</span>
              <span className="font-mono text-sm font-semibold text-indigo-300 tabular-nums">
                1 in 13.3M
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400">
              {liveSnapshot ? 'Current 6/49 Jackpot' : 'Two Ways to Win'}
            </div>
            <div className="mt-1 flex items-baseline gap-2 flex-wrap">
              <span className="text-base font-bold text-white">LOTTO 6/49</span>
              <span className="font-mono text-sm font-semibold text-amber-300 tabular-nums">
                {liveSnapshot?.games['lotto-649']?.currentJackpot || '$5M + Gold Ball'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: Goal Filter Controls */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Step 1. Pick your goal
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Select a priority below to sort and highlight the strongest mathematical fit.
            </p>
          </div>
          {selectedGoal !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedGoal('all')}
              className="self-start sm:self-auto text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter games by goal"
          className="flex flex-wrap gap-2"
        >
          {GOAL_FILTERS.map((filter) => {
            const Icon = filter.icon;
            const isActive = selectedGoal === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setSelectedGoal(filter.id)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer border whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Same-Dollar Comparison & Dynamic Bar Chart */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-indigo-600">
              Step 2. Same-Dollar Comparison
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              If you spend{' '}
              <span className="font-mono text-indigo-600 tabular-nums">${budget}</span> on a single
              draw
            </h2>
          </div>

          <div
            role="group"
            aria-label="Quick budget presets"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start md:self-auto"
          >
            {BUDGET_OPTIONS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setBudget(amount)}
                aria-pressed={budget === amount}
                className={`px-3.5 py-1.5 rounded-md font-mono text-sm font-semibold tabular-nums transition-colors duration-150 cursor-pointer ${
                  budget === amount
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ${amount}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min={6}
            max={30}
            step={6}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            aria-label="Select lottery budget in Canadian dollars"
            className="budget-slider w-full cursor-pointer"
          />
          <div className="flex justify-between font-mono text-xs font-medium text-slate-400 tabular-nums px-0.5">
            {BUDGET_OPTIONS.map((amt) => (
              <span
                key={amt}
                className={budget === amt ? 'text-slate-900 font-semibold' : undefined}
              >
                ${amt}
              </span>
            ))}
          </div>
        </div>

        {/* Visual Bar Chart: Chance of Winning ANY Prize (%) */}
        <div className="pt-6 border-t border-slate-100 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Chance of winning ANY prize with{' '}
                <span className="font-mono tabular-nums">${budget}</span>
              </span>
            </h3>
            <span className="text-xs text-slate-500">Longer bar = better small-win odds</span>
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
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{game.name}</span>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        {game.stats.plays} {game.stats.plays === 1 ? 'play' : 'plays'}
                      </span>
                      {isBestAny && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Best Fit
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {game.stats.anyPrizePercent.toFixed(1)}%{' '}
                      <span className="text-xs text-slate-500 font-normal">
                        (1 in {game.stats.anyPrizeOneIn.toFixed(1)})
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ease-out ${game.barColor}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Calculated using independent play probability:{' '}
            <span className="font-mono text-slate-700">1 − (1 − 1/odds)<sup>plays</sup></span>.
            Most small wins are free plays or modest cash prizes.
          </p>
        </div>
      </section>

      {/* Dynamic Game Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {displayedGames.map((game) => {
          const isWinner = winnerGameId === game.id;
          return (
            <article
              key={game.id}
              className={`bg-white rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between ${
                isWinner
                  ? `ring-2 ${game.ringClass}`
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                {isWinner && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 mb-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Best Fit for Selected Goal</span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                      {game.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{game.drawDays}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-slate-700 tabular-nums">
                        ${game.pricePerPlay} / play
                      </span>
                    </div>
                  </div>
                </div>

                {/* Top prize block — clean surface contrast without nested border */}
                <div className="mt-5 p-4 rounded-xl bg-slate-50">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span>{game.live ? 'Current Est. Top Prize' : 'Top Prize'}</span>
                    {game.live?.nextDrawDate && (
                      <span className="font-mono text-[11px] text-indigo-700 tabular-nums">
                        Next: {game.live.nextDrawDate}
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-0.5">
                    {game.topPrizeLabel}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {game.topPrizeSub}
                  </p>
                </div>

                {/* Latest Official Draw Numbers (shown when live snapshot is active) */}
                {game.live && game.live.latestNumbers.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-emerald-700">Latest Official Draw</span>
                      {game.live.latestDrawDate && (
                        <span className="font-mono text-slate-500 tabular-nums">
                          {game.live.latestDrawDate}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap font-mono tabular-nums">
                      {game.live.latestNumbers.map((n) => (
                        <span
                          key={n}
                          className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold"
                        >
                          {n}
                        </span>
                      ))}
                      {game.live.latestBonus !== null && (
                        <span className="px-2 h-7 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-[11px] font-bold text-amber-900">
                          GN {game.live.latestBonus}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Dynamic metrics */}
                <dl className="mt-5 divide-y divide-slate-100 text-sm">
                  <div className="py-2.5 flex justify-between items-baseline">
                    <dt className="text-slate-500">With ${budget}</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                      {game.stats.plays} {game.stats.plays === 1 ? 'play' : 'plays'}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between items-baseline">
                    <dt className="text-slate-500">Top-Prize Odds</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                      1 in {formatOneIn(game.stats.topPrizeOneIn)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between items-baseline">
                    <dt className="text-slate-500">Any-Prize Chance</dt>
                    <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                      {game.stats.anyPrizePercent.toFixed(1)}%
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5">
                <div className="text-xs text-slate-500">{game.playStructure}</div>
                <div className={`text-xs font-semibold ${game.accentTextClass}`}>
                  Best for: {game.bestFor}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Side-by-Side Baseline Comparison Table */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            Side-by-Side Baseline Comparison (Single Play)
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Official baseline odds per single ticket play in Canada under 2026 rules.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/80 text-xs font-semibold text-slate-500 border-b border-slate-200">
                <th className="py-3 px-6">Game</th>
                <th className="py-3 px-4 text-right">Price / Play</th>
                <th className="py-3 px-4">Draw Days</th>
                <th className="py-3 px-4">Top Prize</th>
                <th className="py-3 px-4 text-right">Top-Prize Odds</th>
                <th className="py-3 px-4 text-right">Any-Prize Odds</th>
                <th className="py-3 px-6">Best For</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {gamesWithStats.map((game) => (
                <tr key={game.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-slate-900 whitespace-nowrap">
                    {game.name}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-800 tabular-nums">
                    ${game.pricePerPlay}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                    {game.drawDays}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{game.topPrizeLabel}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm text-slate-900 tabular-nums whitespace-nowrap">
                    1 in {game.topPrizeOdds.toLocaleString('en-CA')}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs sm:text-sm text-emerald-700 font-semibold tabular-nums whitespace-nowrap">
                    1 in {game.anyPrizeOdds}
                  </td>
                  <td className={`py-3.5 px-6 text-xs font-semibold whitespace-nowrap ${game.accentTextClass}`}>
                    {game.bestFor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Plain-English Odds Translator Accordion */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Info className="w-5 h-5 text-indigo-600 shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Plain-English Odds Translator
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {PLAIN_ENGLISH_ITEMS.map((item) => {
            const isOpen = openAccordion === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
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
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed max-w-3xl">
                    {item.body}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
