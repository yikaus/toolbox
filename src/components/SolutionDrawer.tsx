import { useEffect, useRef } from 'react';
import {
  Briefcase,
  Copy,
  Cpu,
  ExternalLink,
  Link2,
  Share2,
  Star,
  Users,
  X
} from 'lucide-react';
import {
  getGoalMeta,
  getLayerMeta,
  type SolutionItem
} from '../types/solution';

interface SolutionDrawerProps {
  item: SolutionItem | null;
  allItems: SolutionItem[];
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onSelectRelated: (id: string) => void;
  onCopyShareLink: (item: SolutionItem) => void;
  onCopyMarkdown: (item: SolutionItem) => void;
}

export function SolutionDrawer({
  item,
  allItems,
  isFavorite,
  onClose,
  onToggleFavorite,
  onSelectRelated,
  onCopyShareLink,
  onCopyMarkdown
}: SolutionDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!item) return;
    panelRef.current?.scrollTo({ top: 0 });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const layer = getLayerMeta(item.layer);
  const goal = getGoalMeta(item.goal);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="w-full max-w-2xl h-full overflow-y-auto bg-[var(--bg-surface)] border-l border-subtle shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 px-5 py-4 border-b border-subtle bg-[var(--bg-surface)]/95 backdrop-blur-md flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className={`px-2 py-0.5 rounded-md border font-semibold ${layer.badgeClass}`}>
                {layer.name}
              </span>
              <span className="px-2 py-0.5 rounded-md surface-subtle font-medium">
                {goal.title}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold border ${
                  item.readiness === 'Adopt Now'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                }`}
              >
                {item.readiness}
              </span>
              <span className="text-muted">Saved {item.date}</span>
            </div>
            <h2 className="text-lg font-bold leading-snug">{item.title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg surface-subtle hover:border-strong text-muted hover:text-primary cursor-pointer shrink-0"
            aria-label="Close detail drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-5 space-y-5 flex-1">
          {/* Problem Solved Highlight */}
          <div className="rounded-xl p-4 bg-cyan-500/10 border border-cyan-500/30 space-y-1">
            <span className="text-xs uppercase tracking-wider font-bold text-cyan-400">
              What Problem This Solves
            </span>
            <p className="text-sm leading-relaxed text-primary">{item.solves}</p>
          </div>

          {/* Summary */}
          <div className="space-y-1.5">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-muted">
              Executive Summary
            </h3>
            <p className="text-sm text-secondary leading-relaxed">{item.summary}</p>
          </div>

          {/* 3 Core Daily Evaluation Cards */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-muted">
              3-Point Daily AI Analysis
            </h3>

            <div className="rounded-xl p-4 surface-subtle space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                  <Cpu className="w-4 h-4" />
                  1. Is it new AI tech?
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md surface-card">
                  {item.novelty}
                </span>
              </div>
              <p className="text-sm text-secondary leading-relaxed">{item.noveltyDetail}</p>
            </div>

            <div className="rounded-xl p-4 surface-subtle space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Briefcase className="w-4 h-4" />
                  2. Business Value
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md surface-card">
                  {item.businessValue}
                </span>
              </div>
              <p className="text-sm text-secondary leading-relaxed">{item.businessValueDetail}</p>
            </div>

            <div className="rounded-xl p-4 surface-subtle space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400">
                <Users className="w-4 h-4" />
                3. People Behind It
              </div>
              <p className="text-sm text-secondary leading-relaxed">{item.peopleBehindIt}</p>
            </div>
          </div>

          {/* Cross-Layer Synergy Section */}
          <div className="rounded-xl p-4 bg-amber-500/10 border border-amber-500/30 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Link2 className="w-4 h-4" />
              Cross-Layer Architecture Synergy
            </div>
            <p className="text-sm text-secondary leading-relaxed">{item.synergyNote}</p>
            {item.relatedIds.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {item.relatedIds.map((rid) => {
                  const rel = allItems.find((i) => i.id === rid);
                  if (!rel) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectRelated(rid)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold surface-card hover:border-amber-400 transition-colors cursor-pointer"
                    >
                      <span className="font-mono text-[11px] text-amber-400">{rel.layer}</span>
                      <span>{rel.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* External Sources */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-wider font-semibold text-muted">
              Original Sources &amp; Links
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl surface-subtle hover:border-strong text-xs font-medium text-primary transition-colors"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Peer-Sharing Action Footer */}
        <div className="sticky bottom-0 px-5 py-3.5 border-t border-subtle bg-[var(--bg-surface)]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'surface-subtle text-primary hover:border-strong'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{isFavorite ? 'Saved' : 'Save Favorite'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onCopyMarkdown(item)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold surface-subtle hover:border-strong text-primary transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Peer Snippet</span>
            </button>
            <button
              type="button"
              onClick={() => onCopyShareLink(item)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Copy Share Link</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
