import React, { useState } from 'react';
import {
  RefreshCw,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  isSafeExternalUrl,
  type LiveLotterySnapshot
} from '../data/lotteryData';

interface LiveDataBarProps {
  snapshot: LiveLotterySnapshot | null;
  isRefreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onReset: () => void;
  onDismissError: () => void;
}

function formatTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString('en-CA', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
}

export default function LiveDataBar({
  snapshot,
  isRefreshing,
  error,
  onRefresh,
  onReset,
  onDismissError
}: LiveDataBarProps) {
  const [showSources, setShowSources] = useState(false);

  const safeSources = (snapshot?.sources ?? []).filter((s) => isSafeExternalUrl(s.url));

  return (
    <div className="mb-8 space-y-2.5">
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          {snapshot ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Live Official Data Loaded
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 font-mono text-xs tabular-nums">
                Updated {formatTimestamp(snapshot.fetchedAt)}
              </span>
              {safeSources.length > 0 && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSources((prev) => !prev)}
                    aria-expanded={showSources}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                  >
                    <span>
                      {safeSources.length} {safeSources.length === 1 ? 'source' : 'sources'}
                    </span>
                    {showSources ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-slate-600">
              <span className="font-semibold text-slate-900">Baseline 2026 Rules</span>
              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>
                Click <strong>Refresh Live Data</strong> to pull current official jackpots &amp;
                recent winning numbers from Google Search.
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {snapshot && !isRefreshing && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              Use Baseline
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing from Google...' : 'Refresh Live Data'}</span>
          </button>
        </div>
      </div>

      {/* Grounded Sources Drawer */}
      {snapshot && showSources && safeSources.length > 0 && (
        <div className="bg-slate-50 rounded-xl border border-slate-200 px-4 py-3 space-y-2">
          <div className="text-xs font-semibold text-slate-600">
            Grounded Google Search Sources
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {safeSources.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline max-w-xs truncate"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Honest Error Display */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error message"
            className="text-rose-500 hover:text-rose-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
