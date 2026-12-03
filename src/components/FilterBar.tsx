import { Filter, LayoutGrid, Rows3, Search, Star, X } from 'lucide-react';
import type { GoalId, LayerId, NoveltyLevel, ReadinessLevel } from '../types/solution';

export type ViewMode = 'blueprint' | 'layers';

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  readinessFilter: ReadinessLevel | 'All';
  onReadinessChange: (value: ReadinessLevel | 'All') => void;
  noveltyFilter: NoveltyLevel | 'All';
  onNoveltyChange: (value: NoveltyLevel | 'All') => void;
  dateFilter: string;
  dates: string[];
  onDateChange: (value: string) => void;
  layerFilter: LayerId | 'All';
  onLayerChange: (value: LayerId | 'All') => void;
  goalFilter: GoalId | 'All';
  onGoalChange: (value: GoalId | 'All') => void;
  favoritesOnly: boolean;
  favoritesCount: number;
  onToggleFavoritesOnly: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  matchingCount: number;
  totalCount: number;
  onResetFilters: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  readinessFilter,
  onReadinessChange,
  noveltyFilter,
  onNoveltyChange,
  dateFilter,
  dates,
  onDateChange,
  layerFilter,
  onLayerChange,
  goalFilter,
  onGoalChange,
  favoritesOnly,
  favoritesCount,
  onToggleFavoritesOnly,
  viewMode,
  onViewModeChange,
  matchingCount,
  totalCount,
  onResetFilters
}: FilterBarProps) {
  const hasActiveFilters =
    search.trim() !== '' ||
    readinessFilter !== 'All' ||
    noveltyFilter !== 'All' ||
    dateFilter !== 'All' ||
    layerFilter !== 'All' ||
    goalFilter !== 'All' ||
    favoritesOnly;

  return (
    <section className="surface-card rounded-2xl p-3 sm:p-4 space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search solutions, problems solved, authors, orgs (e.g. NVIDIA, OCR, S3, Uber)..."
            className="w-full pl-9 pr-8 py-2 rounded-xl surface-subtle text-sm text-primary placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl p-1 surface-subtle">
            <button
              type="button"
              onClick={() => onViewModeChange('blueprint')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'blueprint'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-muted hover:text-primary'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>3D Blueprint</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('layers')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'layers'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-muted hover:text-primary'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Layer Cards</span>
            </button>
          </div>
        </div>
      </div>

      {/* Facet Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-subtle">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-muted font-medium mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filters:
          </span>

          {/* Readiness Pills */}
          <div className="inline-flex rounded-lg surface-subtle p-0.5">
            {(['All', 'Adopt Now', 'Frontier R&D'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onReadinessChange(r)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  readinessFilter === r
                    ? r === 'Adopt Now'
                      ? 'bg-emerald-600 text-white'
                      : r === 'Frontier R&D'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-600 text-white'
                    : 'text-muted hover:text-primary'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* New AI Tech Select */}
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg surface-subtle text-muted">
            <span>New AI Tech:</span>
            <select
              value={noveltyFilter}
              onChange={(e) => onNoveltyChange(e.target.value as NoveltyLevel | 'All')}
              className="bg-transparent text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="Partially">Partially</option>
              <option value="No">No</option>
            </select>
          </label>

          {/* Date Select */}
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg surface-subtle text-muted">
            <span>Date:</span>
            <select
              value={dateFilter}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent text-primary font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All Dates</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          {/* Active Layer / Goal chip if clicked on Matrix */}
          {layerFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onLayerChange('All')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-medium cursor-pointer"
            >
              Layer: {layerFilter}
              <X className="w-3 h-3" />
            </button>
          )}

          {goalFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onGoalChange('All')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 font-medium cursor-pointer"
            >
              Goal: {goalFilter}
              <X className="w-3 h-3" />
            </button>
          )}

          {/* Favorites Toggle */}
          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
              favoritesOnly
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'surface-subtle text-muted hover:text-primary'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>Saved ({favoritesCount})</span>
          </button>
        </div>

        {/* Status + Reset */}
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>
            Showing <strong className="text-primary">{matchingCount}</strong> of {totalCount}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-cyan-500 hover:text-cyan-400 font-medium underline underline-offset-2 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
