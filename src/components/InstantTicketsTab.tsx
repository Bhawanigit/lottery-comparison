import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { INSTANT_TICKETS, type InstantTicket } from '../data/lotteryData';

type SortOption = 'odds' | 'price' | 'remaining';

function ScratchTicketVisual({ ticket }: { ticket: InstantTicket }) {
  const renderPlayArea = () => {
    switch (ticket.pattern) {
      case 'grid':
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#ffffff" fillOpacity="0.96" />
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
      case 'dots':
        return (
          <g transform="translate(178, 18)">
            <rect x="0" y="0" width="84" height="84" rx="8" fill="#ffffff" fillOpacity="0.96" />
            <text
              x="42"
              y="13"
              fontSize="8.5"
              fontWeight="900"
              textAnchor="middle"
              fill={ticket.gradTo}
              fontFamily="sans-serif"
              letterSpacing="2"
            >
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
                  fill={
                    (r === 1 && c === 2) || (r === 2 && c === 1)
                      ? ticket.gradFrom
                      : '#e2e8f0'
                  }
                />
              ))
            )}
          </g>
        );
      case 'stars':
        return (
          <g transform="translate(178, 18)">
            <rect
              x="0"
              y="0"
              width="84"
              height="84"
              rx="8"
              fill="#fef3c7"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <text
              x="42"
              y="20"
              fontSize="7.5"
              fontWeight="800"
              textAnchor="middle"
              fill="#92400e"
              fontFamily="sans-serif"
            >
              YOUR SYMBOLS
            </text>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${12 + i * 24}, 30)`}>
                <circle cx="9" cy="9" r="9" fill="#d97706" />
                <text
                  x="9"
                  y="12.5"
                  fontSize="10"
                  fontWeight="900"
                  textAnchor="middle"
                  fill="#ffffff"
                >
                  $
                </text>
              </g>
            ))}
            <rect x="10" y="57" width="64" height="17" rx="8.5" fill="#d97706" />
            <text
              x="42"
              y="68.5"
              fontSize="8"
              fontWeight="800"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="sans-serif"
            >
              1 IN {ticket.overallOdds.toFixed(2)}
            </text>
          </g>
        );
      default:
        return (
          <g transform="translate(178, 18)">
            <rect
              x="0"
              y="0"
              width="84"
              height="84"
              rx="8"
              fill="#cbd5e1"
              stroke="#f8fafc"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
            <text
              x="42"
              y="22"
              fontSize="8"
              fontWeight="900"
              textAnchor="middle"
              fill="#334155"
              fontFamily="sans-serif"
            >
              {ticket.id === 'lucky-7s-2' ? 'MATCH 3' : 'SCRATCH HERE'}
            </text>
            <g transform="translate(9, 32)">
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${i * 23}, 0)`}>
                  <rect width="20" height="28" rx="4" fill="#ffffff" />
                  <text
                    x="10"
                    y="20"
                    fontSize="16"
                    fontWeight="900"
                    textAnchor="middle"
                    fill={ticket.gradFrom}
                    fontFamily="sans-serif"
                  >
                    {ticket.id === 'lucky-7s-2' ? '7' : '$'}
                  </text>
                </g>
              ))}
            </g>
            <text
              x="42"
              y="75"
              fontSize="8"
              fontWeight="700"
              textAnchor="middle"
              fill="#475569"
              fontFamily="sans-serif"
            >
              1 in {ticket.overallOdds.toFixed(2)} odds
            </text>
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 280 120"
      className="w-full h-auto rounded-xl"
      role="img"
      aria-label={`${ticket.name} $${ticket.price} instant ticket illustration`}
    >
      <defs>
        <linearGradient id={`grad-${ticket.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={ticket.gradFrom} />
          <stop offset="100%" stopColor={ticket.gradTo} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="280" height="120" rx="12" fill={`url(#grad-${ticket.id})`} />
      <circle cx="0" cy="60" r="8" fill="#ffffff" />
      <circle cx="280" cy="60" r="8" fill="#ffffff" />
      <rect x="16" y="16" width="152" height="88" rx="8" fill="rgba(255,255,255,0.12)" />
      <text x="26" y="42" fill="#ffffff" fontSize="15.5" fontWeight="800" fontFamily="sans-serif">
        {ticket.name}
      </text>
      <text
        x="26"
        y="61"
        fill="rgba(255,255,255,0.92)"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        TOP PRIZE: {ticket.topPrizeLabel}
      </text>
      <rect x="26" y="74" width="60" height="20" rx="6" fill="rgba(255,255,255,0.22)" />
      <text
        x="56"
        y="88"
        fill="#ffffff"
        fontSize="10.5"
        fontWeight="800"
        textAnchor="middle"
        fontFamily="sans-serif"
      >
        ${ticket.price} PLAY
      </text>
      <text
        x="94"
        y="88"
        fill="rgba(255,255,255,0.85)"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="sans-serif"
      >
        INSTANT
      </text>
      {renderPlayArea()}
    </svg>
  );
}

export default function InstantTicketsTab() {
  const [sortBy, setSortBy] = useState<SortOption>('odds');

  const sortedTickets = useMemo(() => {
    const list = [...INSTANT_TICKETS];
    if (sortBy === 'odds') return list.sort((a, b) => a.overallOdds - b.overallOdds);
    if (sortBy === 'price') return list.sort((a, b) => a.price - b.price);
    return list.sort((a, b) => b.topPrizesRemaining - a.topPrizesRemaining);
  }, [sortBy]);

  const rankedByOdds = useMemo(
    () => [...INSTANT_TICKETS].sort((a, b) => a.overallOdds - b.overallOdds),
    []
  );
  const bestOddsTicket = rankedByOdds[0];

  return (
    <div className="space-y-8">
      {/* Header & Sort Controls */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Small Instant Tickets Comparison
            </h1>
            <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
              Compare popular $2–$5 Canadian-style scratch tickets by overall prize odds and
              remaining top prizes.
            </p>
          </div>

          <div
            role="group"
            aria-label="Sort instant tickets"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 self-start md:self-auto"
          >
            {(
              [
                { id: 'odds', label: 'Best Odds First' },
                { id: 'price', label: 'Lowest Price' },
                { id: 'remaining', label: 'Most Top Prizes Left' }
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                aria-pressed={sortBy === opt.id}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  sortBy === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sample Data Notice */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs sm:text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p className="leading-relaxed">
            <strong>Sample Data &amp; Illustration:</strong> Ticket artwork and remaining-prize
            counts are illustrative examples for comparison. Always verify live remaining prizes on
            your official provincial lottery website before purchasing.
          </p>
        </div>
      </section>

      {/* Comparison Bar Chart */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Which Instant Lottery Usually Wins a Prize Most Often?</span>
          </h2>
          <div className="text-xs font-semibold text-emerald-700 font-mono tabular-nums">
            Top Odds: {bestOddsTicket.name} (1 in {bestOddsTicket.overallOdds.toFixed(2)})
          </div>
        </div>

        <div className="space-y-3.5">
          {rankedByOdds.map((t) => {
            const winChancePct = (1 / t.overallOdds) * 100;
            const barWidth = Math.max(15, (winChancePct / 35) * 100);
            return (
              <div key={t.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-slate-900">{t.name}</span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      ${t.price}
                    </span>
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-semibold text-slate-900 tabular-nums">
                    {winChancePct.toFixed(1)}%{' '}
                    <span className="text-slate-500 font-normal">
                      (1 in {t.overallOdds.toFixed(2)})
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${t.barColor}`}
                    style={{ width: `${Math.min(100, barWidth)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          Note: Overall odds include break-even prizes (winning back your ticket price) and free
          plays.
        </p>
      </section>

      {/* Instant Ticket Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedTickets.map((ticket) => {
          const isBestOdds = ticket.id === bestOddsTicket.id;
          return (
            <article
              key={ticket.id}
              className={`bg-white rounded-2xl p-5 border transition-colors flex flex-col justify-between ${
                isBestOdds
                  ? 'ring-2 ring-emerald-600 border-emerald-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-4">
                <ScratchTicketVisual ticket={ticket} />

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{ticket.name}</h3>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                      <span className={`font-semibold ${ticket.accentTextClass}`}>
                        {ticket.tag}
                      </span>
                      {isBestOdds && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Highest Rate
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    ${ticket.price}
                  </span>
                </div>

                <dl className="divide-y divide-slate-100 text-sm border-t border-slate-100">
                  <div className="py-2 flex justify-between">
                    <dt className="text-slate-500">Overall Any-Prize Odds</dt>
                    <dd className="font-mono font-semibold text-emerald-700 tabular-nums">
                      1 in {ticket.overallOdds.toFixed(2)}
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-slate-500">Win Rate</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                      {((1 / ticket.overallOdds) * 100).toFixed(1)}%
                    </dd>
                  </div>
                  <div className="py-2 flex justify-between">
                    <dt className="text-slate-500">Top Prizes Remaining</dt>
                    <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                      {ticket.topPrizesRemaining} of {ticket.topPrizesTotal}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Est. Tickets Remaining</span>
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      {ticket.ticketsLeftPct}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${ticket.barColor}`}
                      style={{ width: `${ticket.ticketsLeftPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Illustrative design</span>
                <a
                  href="https://www.olg.ca/en/lottery/play-instant-games.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  Official Ticket Image
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
