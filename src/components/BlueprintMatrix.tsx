import {
  ArrowRight,
  Bot,
  Compass,
  Cpu,
  Database,
  Link2,
  Star,
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import {
  GOALS,
  LAYERS,
  getGoalMeta,
  getLayerMeta,
  type GoalId,
  type LayerId,
  type SolutionItem
} from '../types/solution';

interface BlueprintMatrixProps {
  allItems: SolutionItem[];
  filteredItems: SolutionItem[];
  activeId: string | null;
  onHoverItem: (id: string | null) => void;
  onOpenDrawer: (id: string) => void;
  favorites: Set<string>;
  layerFilter: LayerId | 'All';
  onToggleLayerFilter: (layer: LayerId) => void;
  goalFilter: GoalId | 'All';
  onToggleGoalFilter: (goal: GoalId) => void;
}

function LayerIcon({ id }: { id: LayerId }) {
  switch (id) {
    case 'L4':
      return <Compass className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'L3':
      return <Bot className="w-4 h-4 text-purple-400 shrink-0" />;
    case 'L2':
      return <Database className="w-4 h-4 text-cyan-400 shrink-0" />;
    case 'L1':
      return <Cpu className="w-4 h-4 text-blue-400 shrink-0" />;
  }
}

function GoalIcon({ id }: { id: GoalId }) {
  switch (id) {
    case 'cost':
      return <Zap className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'accuracy':
      return <Target className="w-4 h-4 text-cyan-400 shrink-0" />;
    case 'scale':
      return <TrendingUp className="w-4 h-4 text-amber-400 shrink-0" />;
  }
}

export function BlueprintMatrix({
  allItems,
  filteredItems,
  activeId,
  onHoverItem,
  onOpenDrawer,
  favorites,
  layerFilter,
  onToggleLayerFilter,
  goalFilter,
  onToggleGoalFilter
}: BlueprintMatrixProps) {
  const filteredIds = new Set(filteredItems.map((i) => i.id));
  const focusedItem =
    allItems.find((i) => i.id === activeId) ?? filteredItems[0] ?? allItems[0] ?? null;
  const synergySet = new Set(focusedItem?.relatedIds ?? []);

  return (
    <section className="space-y-4">
      {/* Main 3D Architectural Blueprint Container */}
      <div className="surface-card blueprint-bg rounded-2xl p-4 sm:p-5 space-y-4 overflow-hidden">
        {/* Matrix Legend Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold tracking-tight">
              System Altitude × Business Goal Matrix
            </h2>
            <p className="text-xs text-muted">
              Hover any solution to illuminate cross-layer synergy · Click to drill down · Click any layer or goal header to slice
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Adopt Now
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              Frontier R&amp;D
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm border-2 border-amber-400 bg-amber-400/20" />
              Cross-Layer Synergy
            </span>
          </div>
        </div>

        {/* Responsive Horizontally Scrollable 4x3 Blueprint Grid */}
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[760px] space-y-2.5">
            {/* Horizontal Business Goal Column Headers */}
            <div className="grid grid-cols-[200px_1fr_1fr_1fr] gap-2.5 items-stretch">
              <div className="px-3 py-2 flex flex-col justify-end">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                  Stack Altitude ↓
                </span>
              </div>
              {GOALS.map((goal) => {
                const isSelected = goalFilter === goal.id;
                const count = filteredItems.filter((i) => i.goal === goal.id).length;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => onToggleGoalFilter(goal.id)}
                    className={`text-left rounded-xl px-3.5 py-2.5 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-500/50 ring-1 ring-cyan-500/40'
                        : 'surface-card hover:border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                        <GoalIcon id={goal.id} />
                        {goal.title}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 rounded-md surface-subtle text-muted font-mono">
                        {count}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5 leading-snug">{goal.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {/* 4 Vertically Stacked Layers (L4 -> L1) */}
            {LAYERS.map((layer) => {
              const isLayerActive = layerFilter === layer.id;
              const isFocusedLayer = focusedItem?.layer === layer.id;
              const layerCount = filteredItems.filter((i) => i.layer === layer.id).length;

              return (
                <div
                  key={layer.id}
                  className="grid grid-cols-[200px_1fr_1fr_1fr] gap-2.5 items-stretch"
                >
                  {/* Vertical Stack Altitude Label */}
                  <button
                    type="button"
                    onClick={() => onToggleLayerFilter(layer.id)}
                    className={`text-left rounded-xl p-3 border border-l-4 transition-all cursor-pointer flex flex-col justify-between ${layer.borderClass} ${
                      isLayerActive
                        ? 'bg-cyan-500/10 border-cyan-500/50'
                        : isFocusedLayer
                          ? 'surface-elevated border-strong'
                          : 'surface-card hover:border-strong'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-tight">
                          <LayerIcon id={layer.id} />
                          {layer.name}
                        </span>
                        <span className="text-[11px] font-mono text-muted">{layerCount}</span>
                      </div>
                      <p className="text-[11px] text-muted leading-snug">{layer.subtitle}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-muted/80 mt-2">
                      {layer.altitude}
                    </span>
                  </button>

                  {/* 3 Business Goal Cells for this Layer */}
                  {GOALS.map((goal) => {
                    const cellSolutions = allItems.filter(
                      (i) => i.layer === layer.id && i.goal === goal.id
                    );
                    const cellDimmed =
                      (layerFilter !== 'All' && layerFilter !== layer.id) ||
                      (goalFilter !== 'All' && goalFilter !== goal.id);

                    return (
                      <div
                        key={goal.id}
                        className={`rounded-xl p-2.5 border transition-all flex flex-col justify-center gap-2 min-h-[104px] ${
                          cellDimmed
                            ? 'surface-subtle opacity-35'
                            : 'surface-subtle/90 hover:border-strong'
                        }`}
                      >
                        {cellSolutions.length === 0 ? (
                          <span className="text-xs text-muted/40 text-center select-none">
                            Open slot
                          </span>
                        ) : (
                          cellSolutions.map((item) => {
                            const matchesFilter = filteredIds.has(item.id);
                            const isFocused = focusedItem?.id === item.id;
                            const isSynergy = synergySet.has(item.id);
                            const isFav = favorites.has(item.id);

                            return (
                              <button
                                key={item.id}
                                type="button"
                                onMouseEnter={() => onHoverItem(item.id)}
                                onFocus={() => onHoverItem(item.id)}
                                onClick={() => onOpenDrawer(item.id)}
                                className={`group w-full text-left rounded-lg px-2.5 py-2 border transition-all cursor-pointer ${
                                  !matchesFilter
                                    ? 'opacity-25 surface-card border-subtle'
                                    : isFocused
                                      ? 'bg-cyan-600/15 border-cyan-500 shadow-md shadow-cyan-500/10 ring-1 ring-cyan-500/40'
                                      : isSynergy
                                        ? 'bg-amber-500/10 border-amber-400/80 shadow-sm shadow-amber-500/10 ring-1 ring-amber-400/40'
                                        : 'surface-card hover:border-strong'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold truncate">
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${
                                        item.readiness === 'Adopt Now'
                                          ? 'bg-emerald-500'
                                          : 'bg-purple-500'
                                      }`}
                                    />
                                    <span className="truncate">{item.shortTitle}</span>
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {isSynergy && (
                                      <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-400/40">
                                        Synergy
                                      </span>
                                    )}
                                    {isFav && (
                                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-muted">
                                  <span className="truncate">{item.author}</span>
                                  <span
                                    className={`shrink-0 font-medium ${
                                      item.businessValue === 'Very High'
                                        ? 'text-emerald-400'
                                        : item.businessValue === 'High'
                                          ? 'text-cyan-400'
                                          : 'text-muted'
                                    }`}
                                  >
                                    {item.businessValue}
                                  </span>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Z-Axis Live Synergy & Drill-Down Dock */}
      {focusedItem && (
        <div className="surface-card rounded-2xl p-4 sm:p-5 border-l-4 border-l-cyan-500 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded-md border font-semibold ${getLayerMeta(focusedItem.layer).badgeClass}`}>
                  {getLayerMeta(focusedItem.layer).name}
                </span>
                <span className="px-2 py-0.5 rounded-md surface-subtle font-medium">
                  {getGoalMeta(focusedItem.goal).title}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md font-medium border ${
                    focusedItem.readiness === 'Adopt Now'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                  }`}
                >
                  {focusedItem.readiness}
                </span>
                <span className="px-2 py-0.5 rounded-md surface-subtle text-muted">
                  New AI Tech: <strong className="text-primary">{focusedItem.novelty}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-md surface-subtle text-muted">
                  Value: <strong className="text-primary">{focusedItem.businessValue}</strong>
                </span>
              </div>

              <h3 className="text-base font-bold leading-snug pt-0.5">{focusedItem.title}</h3>
              <p className="text-sm text-secondary leading-relaxed">
                <strong className="text-primary">Solves:</strong> {focusedItem.solves}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenDrawer(focusedItem.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <span>Inspect Full Analysis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Cross-Layer Synergy Connections */}
          <div className="pt-2.5 border-t border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2 text-xs text-muted min-w-0">
              <Link2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-amber-400">Cross-Layer Synergy:</strong>{' '}
                {focusedItem.synergyNote}
              </p>
            </div>
            {focusedItem.relatedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {focusedItem.relatedIds.map((rid) => {
                  const rel = allItems.find((i) => i.id === rid);
                  if (!rel) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onOpenDrawer(rid)}
                      onMouseEnter={() => onHoverItem(rid)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-colors cursor-pointer"
                    >
                      <span className="font-mono text-[10px] opacity-80">{rel.layer}</span>
                      <span>{rel.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
