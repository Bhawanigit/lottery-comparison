import React, { useState, useCallback, useEffect } from 'react';
import {
  ExternalLink,
  HeartHandshake,
  Scale,
  Ticket,
  BarChart3,
  Sparkles
} from 'lucide-react';
import CompareGamesTab from './components/CompareGamesTab';
import InstantTicketsTab from './components/InstantTicketsTab';
import StatisticalAnalysisLab from './components/StatisticalAnalysisLab';
import LiveDataBar from './components/LiveDataBar';
import {
  OFFICIAL_LINKS,
  loadCachedLiveSnapshot,
  persistCachedLiveSnapshot,
  clearCachedLiveSnapshot,
  type TabId,
  type LiveLotterySnapshot
} from './data/lotteryData';

interface NavTabConfig {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
  inactiveIconClass: string;
}

const NAV_TABS: NavTabConfig[] = [
  {
    id: 'compare',
    label: 'Compare Games',
    icon: Scale,
    activeClass: 'bg-slate-900 text-white shadow-sm shadow-slate-900/20',
    inactiveIconClass: 'text-slate-600 group-hover:text-slate-900'
  },
  {
    id: 'instant',
    label: 'Instant Tickets',
    icon: Ticket,
    activeClass: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
    inactiveIconClass: 'text-emerald-600 group-hover:text-emerald-700'
  },
  {
    id: 'lab',
    label: 'Statistical Lab',
    icon: BarChart3,
    activeClass: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25',
    inactiveIconClass: 'text-indigo-600 group-hover:text-indigo-700'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('compare');
  const [liveSnapshot, setLiveSnapshot] = useState<LiveLotterySnapshot | null>(() =>
    loadCachedLiveSnapshot()
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  // Hydrate server-cached snapshot on mount (no upstream call triggered)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/lottery/live')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { snapshot?: LiveLotterySnapshot | null } | null) => {
        if (cancelled || !data?.snapshot) return;
        setLiveSnapshot((current) => {
          if (!current || data.snapshot!.fetchedAt > current.fetchedAt) {
            persistCachedLiveSnapshot(data.snapshot!);
            return data.snapshot!;
          }
          return current;
        });
      })
      .catch(() => {
        // Offline or dev proxy restarting — keep cached snapshot silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefreshLiveData = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setRefreshError(null);

    try {
      const response = await fetch('/api/lottery/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = (await response.json().catch(() => ({}))) as {
        snapshot?: LiveLotterySnapshot;
        error?: string;
      };

      if (!response.ok) {
        if (data.snapshot) {
          setLiveSnapshot(data.snapshot);
          persistCachedLiveSnapshot(data.snapshot);
        }
        throw new Error(
          data.error || 'Could not refresh live lottery data. Please try again shortly.'
        );
      }

      if (!data.snapshot) {
        throw new Error('Refresh succeeded but returned no lottery data.');
      }

      setLiveSnapshot(data.snapshot);
      persistCachedLiveSnapshot(data.snapshot);
    } catch (err) {
      setRefreshError(
        err instanceof Error
          ? err.message
          : 'Could not reach the live refresh service. Please try again.'
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  const handleResetToBaseline = useCallback(() => {
    setLiveSnapshot(null);
    setRefreshError(null);
    clearCachedLiveSnapshot();
  }, []);

  const handleSelectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToQuickPick = useCallback(() => {
    setActiveTab('lab');
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const el = document.getElementById('quick-pick-generator');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Three-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectTab('compare')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            lottery<span className="text-indigo-600">Comparison</span>
          </button>

          {/* Zone 2: Prominent Icon-Backed Tab Buttons (Desktop) */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/90 border border-slate-200/80"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                    isActive
                      ? tab.activeClass
                      : 'text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-white' : tab.inactiveIconClass
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Lucky Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleJumpToQuickPick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs sm:text-sm font-bold shadow-xs shadow-amber-500/25 transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Quick Pick</span>
            </button>
          </div>
        </div>

        {/* Compact Attractive Mobile Tab Buttons */}
        <nav
          aria-label="Primary sections mobile"
          className="md:hidden border-t border-slate-100 bg-slate-50/90 px-3 py-1.5 grid grid-cols-3 gap-1.5"
        >
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? tab.activeClass
                    : 'bg-white text-slate-700 border border-slate-200/80'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-white' : tab.inactiveIconClass
                  }`}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <LiveDataBar
          snapshot={liveSnapshot}
          isRefreshing={isRefreshing}
          error={refreshError}
          onRefresh={handleRefreshLiveData}
          onReset={handleResetToBaseline}
          onDismissError={() => setRefreshError(null)}
        />

        {activeTab === 'compare' && <CompareGamesTab liveSnapshot={liveSnapshot} />}
        {activeTab === 'instant' && <InstantTicketsTab />}
        {activeTab === 'lab' && <StatisticalAnalysisLab liveSnapshot={liveSnapshot} />}
      </main>

      {/* Independent Information & Responsible Gambling Footer */}
      <footer className="mt-12 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Independent Information &amp; Responsible Gambling</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Independent informational site. Not affiliated with or endorsed by OLG,
                Loto-Québec, BCLC, ALC, or WCLC. No tickets are sold here.
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                No combination or past result predicts future winning numbers. Play responsibly.
                Legal age is 19+ in most provinces (18+ in AB, MB, QC). Support:{' '}
                <a
                  href="https://www.connexontario.ca"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  ConnexOntario (1-866-531-2600)
                </a>
                .
              </p>
            </div>

            <div className="space-y-2.5 shrink-0">
              <div className="text-xs font-semibold text-slate-500">
                Official Provincial Lotteries
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {OFFICIAL_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-indigo-600 hover:underline transition-colors whitespace-nowrap"
                  >
                    <span>{link.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2026 lotteryComparison. Educational &amp; comparison purposes only.</span>
            <span>Game rules &amp; jackpots subject to official operator updates.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
