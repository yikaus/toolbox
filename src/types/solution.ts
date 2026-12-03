export type LayerId = 'L4' | 'L3' | 'L2' | 'L1';
export type GoalId = 'cost' | 'accuracy' | 'scale';
export type ReadinessLevel = 'Adopt Now' | 'Frontier R&D';
export type NoveltyLevel = 'Yes' | 'Partially' | 'No';
export type BusinessValueLevel = 'Very High' | 'High' | 'Medium-High' | 'Medium' | 'Low';

export interface SolutionLink {
  label: string;
  url: string;
  kind: 'x' | 'github' | 'huggingface' | 'blog' | 'paper' | 'other';
}

export interface SolutionItem {
  id: string;
  statusId?: string;
  date: string;
  postDate: string;
  title: string;
  shortTitle: string;
  author: string;
  handle?: string;
  layer: LayerId;
  goal: GoalId;
  readiness: ReadinessLevel;
  solves: string;
  synergyNote: string;
  relatedIds: string[];
  summary: string;
  novelty: NoveltyLevel;
  noveltyDetail: string;
  businessValue: BusinessValueLevel;
  businessValueDetail: string;
  peopleBehindIt: string;
  links: SolutionLink[];
}

export interface SolutionsDataset {
  generatedAt: string;
  docUrl: string;
  totalCount: number;
  dates: string[];
  items: SolutionItem[];
}

export interface LayerMeta {
  id: LayerId;
  name: string;
  shortName: string;
  altitude: string;
  subtitle: string;
  accentHex: string;
  badgeClass: string;
  borderClass: string;
}

export interface GoalMeta {
  id: GoalId;
  title: string;
  subtitle: string;
}

export const LAYERS: LayerMeta[] = [
  {
    id: 'L4',
    name: 'L4 · Strategy & Market',
    shortName: 'Strategy',
    altitude: 'Executive & Market Lens',
    subtitle: 'Token economics, competitive shifts, and long-term bets',
    accentHex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    borderClass: 'border-l-amber-500'
  },
  {
    id: 'L3',
    name: 'L3 · Agents & Workflows',
    shortName: 'Agents',
    altitude: 'Execution & Orchestration',
    subtitle: 'Multi-agent teams, skills governance, and daily engineering ops',
    accentHex: '#a855f7',
    badgeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    borderClass: 'border-l-purple-500'
  },
  {
    id: 'L2',
    name: 'L2 · Data, Docs & Memory',
    shortName: 'Data & Docs',
    altitude: 'Context & Knowledge Grounding',
    subtitle: 'Semantic SQL graphs, PDF/OCR pipelines, search, and memory models',
    accentHex: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    borderClass: 'border-l-cyan-500'
  },
  {
    id: 'L1',
    name: 'L1 · Models, Inference & Infra',
    shortName: 'Compute & Models',
    altitude: 'Runtime & Hardware Foundation',
    subtitle: 'Model distillation, bare-metal/kernel speedups, and edge telemetry',
    accentHex: '#3b82f6',
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    borderClass: 'border-l-blue-500'
  }
];

export const GOALS: GoalMeta[] = [
  {
    id: 'cost',
    title: 'Cost & Speed',
    subtitle: 'Cut token bills, GPU spend & ops overhead'
  },
  {
    id: 'accuracy',
    title: 'Accuracy & Capability',
    subtitle: 'Higher precision, less hallucination & new unlocks'
  },
  {
    id: 'scale',
    title: 'Scale & Strategy',
    subtitle: 'Team governance, observability & market positioning'
  }
];

export function getLayerMeta(id: LayerId): LayerMeta {
  return LAYERS.find((l) => l.id === id) ?? LAYERS[2];
}

export function getGoalMeta(id: GoalId): GoalMeta {
  return GOALS.find((g) => g.id === id) ?? GOALS[0];
}
