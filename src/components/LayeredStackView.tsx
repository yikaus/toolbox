import { ExternalLink, Link2, Share2, Star, Users } from 'lucide-react';
import {
  LAYERS,
  getGoalMeta,
  type SolutionItem
} from '../types/solution';

interface LayeredStackViewProps {
  items: SolutionItem[];
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  onOpenDrawer: (id: string) => void;
  onCopyShareLink: (item: SolutionItem) => void;
}

export function LayeredStackView({
  items,
  favorites,
  onToggleFavorite,
  onOpenDrawer,
  onCopyShareLink
}: LayeredStackViewProps) {
  if (items.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center space-y-2">
        <p className="text-base font-semibold">No solutions match the current filters.</p>
        <p className="text-sm text-muted">
          Try clearing your search query or switching back to All Readiness / All Dates.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {LAYERS.map((layer) => {
        const layerItems = items.filter((i) => i.layer === layer.id);
        if (layerItems.length === 0) return null;

        return (
          <div
            key={layer.id}
            className={`surface-card rounded-2xl p-4 sm:p-5 border-l-4 ${layer.borderClass} space-y-4`}
          >
            {/* Layer Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-subtle">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight">{layer.name}</h2>
                  <span className="text-xs px-2 py-0.5 rounded-full surface-subtle text-muted font-mono">
                    {layerItems.length} {layerItems.length === 1 ? 'solution' : 'solutions'}
                  </span>
                </div>
                <p className="text-xs text-muted mt-0.5">{layer.subtitle}</p>
              </div>
              <span className="text-xs uppercase tracking-wider text-muted font-medium">
                {layer.altitude}
              </span>
            </div>

            {/* Cards Grid inside this Stack Layer */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {layerItems.map((item) => {
                const isFav = favorites.has(item.id);
                const primaryLink =
                  item.links.find((l) => l.kind === 'github' || l.kind === 'huggingface') ??
                  item.links[0];

                return (
                  <article
                    key={item.id}
                    className="surface-subtle rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-strong transition-all"
                  >
                    <div className="space-y-2.5">
                      {/* Top Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold border ${
                              item.readiness === 'Adopt Now'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                            }`}
                          >
                            {item.readiness}
                          </span>
                          <span className="px-2 py-0.5 rounded-md surface-card text-muted font-medium">
                            {getGoalMeta(item.goal).title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(item.id)}
                          className="p-1 rounded-md hover:bg-amber-500/10 text-muted hover:text-amber-400 transition-colors cursor-pointer"
                          aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                        >
                          <Star
                            className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                          />
                        </button>
                      </div>

                      {/* Title */}
                      <button
                        type="button"
                        onClick={() => onOpenDrawer(item.id)}
                        className="text-left block w-full group cursor-pointer"
                      >
                        <h3 className="text-sm font-bold leading-snug group-hover:text-cyan-400 transition-colors">
                          {item.title}
                        </h3>
                      </button>

                      {/* Problem Solved Box */}
                      <p className="text-xs text-secondary leading-relaxed rounded-lg p-2.5 surface-card">
                        <strong className="text-primary">Solves:</strong> {item.solves}
                      </p>

                      {/* Core Evaluation Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md surface-card text-muted">
                          New AI Tech: <strong className="text-primary">{item.novelty}</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded-md surface-card text-muted">
                          Value: <strong className="text-primary">{item.businessValue}</strong>
                        </span>
                        <span className="px-2 py-0.5 rounded-md surface-card text-muted">
                          {item.date}
                        </span>
                      </div>

                      {/* People Attribution */}
                      <div className="flex items-start gap-1.5 text-xs text-muted">
                        <Users className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <p className="line-clamp-2 leading-snug">{item.peopleBehindIt}</p>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-2.5 border-t border-subtle flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDrawer(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-500 hover:text-cyan-400 cursor-pointer"
                      >
                        <span>Full Analysis</span>
                        {item.relatedIds.length > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-400 ml-1">
                            <Link2 className="w-3 h-3" />
                            {item.relatedIds.length}
                          </span>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onCopyShareLink(item)}
                          className="p-1.5 rounded-lg surface-card hover:border-strong text-muted hover:text-primary transition-colors cursor-pointer"
                          title="Copy direct share link for peers"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        {primaryLink && (
                          <a
                            href={primaryLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg surface-card hover:border-strong text-muted hover:text-primary transition-colors"
                            title={primaryLink.label}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
