import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import rawData from './data/solutions.json';
import { Header } from './components/Header';
import { FilterBar, type ViewMode } from './components/FilterBar';
import { BlueprintMatrix } from './components/BlueprintMatrix';
import { LayeredStackView } from './components/LayeredStackView';
import { SolutionDrawer } from './components/SolutionDrawer';
import {
  getGoalMeta,
  getLayerMeta,
  type GoalId,
  type LayerId,
  type NoveltyLevel,
  type ReadinessLevel,
  type SolutionItem,
  type SolutionsDataset
} from './types/solution';

const dataset = rawData as SolutionsDataset;
const FAV_STORAGE_KEY = 'ai-solution-box:favorites:v1';
const THEME_STORAGE_KEY = 'ai-solution-box:theme:v1';

function readInitialFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr) : new Set();
  } catch {
    return new Set();
  }
}

function readInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    return true;
  } catch {
    return true;
  }
}

function readInitialSolutionParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('solution');
  if (id && dataset.items.some((i) => i.id === id)) {
    return id;
  }
  return null;
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);
  const [favorites, setFavorites] = useState<Set<string>>(readInitialFavorites);
  const [viewMode, setViewMode] = useState<ViewMode>('blueprint');

  // Filter states
  const [search, setSearch] = useState('');
  const [readinessFilter, setReadinessFilter] = useState<ReadinessLevel | 'All'>('All');
  const [noveltyFilter, setNoveltyFilter] = useState<NoveltyLevel | 'All'>('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [layerFilter, setLayerFilter] = useState<LayerId | 'All'>('All');
  const [goalFilter, setGoalFilter] = useState<GoalId | 'All'>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Interactive focus & drawer states
  const [hoveredId, setHoveredId] = useState<string | null>('nvidia-auto-ontology');
  const [drawerId, setDrawerId] = useState<string | null>(readInitialSolutionParam);
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode]);

  // Sync URL query param ?solution=<id> when drawer opens/closes
  useEffect(() => {
    const url = new URL(window.location.href);
    if (drawerId) {
      url.searchParams.set('solution', drawerId);
    } else {
      url.searchParams.delete('solution');
    }
    window.history.replaceState({}, '', url.toString());
  }, [drawerId]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((cur) => (cur === message ? null : cur));
    }, 2400);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleCopyShareLink = async (item: SolutionItem) => {
    const url = new URL(window.location.href);
    url.searchParams.set('solution', item.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(`Copied share link for "${item.shortTitle}"`);
    } catch {
      showToast(`Link ready: ?solution=${item.id}`);
    }
  };

  const handleCopyMarkdown = async (item: SolutionItem) => {
    const layer = getLayerMeta(item.layer).name;
    const goal = getGoalMeta(item.goal).title;
    const primaryUrl = item.links[0]?.url ?? '';
    const snippet = [
      `**${item.title}**`,
      `• Layer & Goal: ${layer} | ${goal} (${item.readiness})`,
      `• Solves: ${item.solves}`,
      `• New AI Tech: ${item.novelty} | Business Value: ${item.businessValue}`,
      `• People Behind It: ${item.peopleBehindIt}`,
      primaryUrl ? `• Source: ${primaryUrl}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(snippet);
      showToast(`Copied peer summary for "${item.shortTitle}"`);
    } catch {
      showToast('Unable to access clipboard in this browser context');
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.items.filter((item) => {
      if (readinessFilter !== 'All' && item.readiness !== readinessFilter) return false;
      if (noveltyFilter !== 'All' && item.novelty !== noveltyFilter) return false;
      if (dateFilter !== 'All' && item.date !== dateFilter) return false;
      if (layerFilter !== 'All' && item.layer !== layerFilter) return false;
      if (goalFilter !== 'All' && item.goal !== goalFilter) return false;
      if (favoritesOnly && !favorites.has(item.id)) return false;
      if (q) {
        const haystack = [
          item.title,
          item.shortTitle,
          item.author,
          item.handle ?? '',
          item.solves,
          item.summary,
          item.peopleBehindIt,
          item.synergyNote,
          item.layer,
          item.goal
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    search,
    readinessFilter,
    noveltyFilter,
    dateFilter,
    layerFilter,
    goalFilter,
    favoritesOnly,
    favorites
  ]);

  const adoptNowCount = useMemo(
    () => dataset.items.filter((i) => i.readiness === 'Adopt Now').length,
    []
  );
  const frontierCount = dataset.totalCount - adoptNowCount;
  const drawerItem = useMemo(
    () => dataset.items.find((i) => i.id === drawerId) ?? null,
    [drawerId]
  );

  const resetFilters = () => {
    setSearch('');
    setReadinessFilter('All');
    setNoveltyFilter('All');
    setDateFilter('All');
    setLayerFilter('All');
    setGoalFilter('All');
    setFavoritesOnly(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        totalCount={dataset.totalCount}
        adoptNowCount={adoptNowCount}
        frontierCount={frontierCount}
        latestDate={dataset.dates[0] ?? 'N/A'}
        docUrl={dataset.docUrl}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          readinessFilter={readinessFilter}
          onReadinessChange={setReadinessFilter}
          noveltyFilter={noveltyFilter}
          onNoveltyChange={setNoveltyFilter}
          dateFilter={dateFilter}
          dates={dataset.dates}
          onDateChange={setDateFilter}
          layerFilter={layerFilter}
          onLayerChange={setLayerFilter}
          goalFilter={goalFilter}
          onGoalChange={setGoalFilter}
          favoritesOnly={favoritesOnly}
          favoritesCount={favorites.size}
          onToggleFavoritesOnly={() => setFavoritesOnly((v) => !v)}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          matchingCount={filteredItems.length}
          totalCount={dataset.totalCount}
          onResetFilters={resetFilters}
        />

        {viewMode === 'blueprint' ? (
          <div className="space-y-6">
            <BlueprintMatrix
              allItems={dataset.items}
              filteredItems={filteredItems}
              activeId={hoveredId}
              onHoverItem={setHoveredId}
              onOpenDrawer={(id) => {
                setHoveredId(id);
                setDrawerId(id);
              }}
              favorites={favorites}
              layerFilter={layerFilter}
              onToggleLayerFilter={(layer) =>
                setLayerFilter((cur) => (cur === layer ? 'All' : layer))
              }
              goalFilter={goalFilter}
              onToggleGoalFilter={(goal) =>
                setGoalFilter((cur) => (cur === goal ? 'All' : goal))
              }
            />

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
                  Layered Deep-Dive Breakdown (L4 → L1)
                </h2>
                <span className="text-xs text-muted">
                  {filteredItems.length} visible solutions
                </span>
              </div>
              <LayeredStackView
                items={filteredItems}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onOpenDrawer={(id) => {
                  setHoveredId(id);
                  setDrawerId(id);
                }}
                onCopyShareLink={handleCopyShareLink}
              />
            </div>
          </div>
        ) : (
          <LayeredStackView
            items={filteredItems}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenDrawer={(id) => {
              setHoveredId(id);
              setDrawerId(id);
            }}
            onCopyShareLink={handleCopyShareLink}
          />
        )}
      </main>

      <footer className="border-t border-subtle mt-10 py-5 px-4 sm:px-6 text-center text-xs text-muted">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            AI Solution Box · Synced from curated daily X bookmarks ({dataset.totalCount} solutions)
          </span>
          <span>Run `npm run sync` after any new daily digest to refresh.</span>
        </div>
      </footer>

      <SolutionDrawer
        item={drawerItem}
        allItems={dataset.items}
        isFavorite={drawerItem ? favorites.has(drawerItem.id) : false}
        onClose={() => setDrawerId(null)}
        onToggleFavorite={handleToggleFavorite}
        onSelectRelated={(id) => {
          setHoveredId(id);
          setDrawerId(id);
        }}
        onCopyShareLink={handleCopyShareLink}
        onCopyMarkdown={handleCopyMarkdown}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium shadow-xl border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
