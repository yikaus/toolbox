import { BookOpen, Layers, Moon, Sparkles, Sun } from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  adoptNowCount: number;
  frontierCount: number;
  latestDate: string;
  docUrl: string;
  darkMode: boolean;
  onToggleTheme: () => void;
}

export function Header({
  totalCount,
  adoptNowCount,
  frontierCount,
  latestDate,
  docUrl,
  darkMode,
  onToggleTheme
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-subtle backdrop-blur-md bg-[var(--bg-page)]/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
                AI Solution Box
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-500 border border-cyan-500/30">
                <Sparkles className="w-3 h-3" />
                3D Architecture Blueprint
              </span>
            </div>
            <p className="text-xs text-muted truncate">
              Daily X Intelligence · 4 Stack Layers × 3 Business Goals × Cross-Layer Synergy
            </p>
          </div>
        </div>

        {/* KPI Pills + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <span className="px-2.5 py-1 rounded-lg surface-card font-medium">
              {totalCount} Solutions
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 font-medium">
              {adoptNowCount} Adopt Now
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/25 font-medium">
              {frontierCount} Frontier R&amp;D
            </span>
            <span className="px-2.5 py-1 rounded-lg surface-card text-muted">
              Latest: {latestDate}
            </span>
          </div>

          <a
            href={docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-sm"
            title="Open full Google Doc / NotebookLM source"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Google Doc</span>
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg surface-card hover:border-strong transition-colors cursor-pointer"
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </div>
    </header>
  );
}
