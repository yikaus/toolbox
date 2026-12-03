import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const DEFAULT_DIGEST_PATH =
  process.env.DIGEST_PATH ||
  '/Users/amy/.gemini/antigravity/scratch/x-bookmarks-digest/digest.md';
const ENRICHMENT_PATH = path.join(projectRoot, 'src/data/enrichment.json');
const OUTPUT_PATH = path.join(projectRoot, 'src/data/solutions.json');
const DOC_URL =
  'https://docs.google.com/document/d/1QDBG1uqBnmGtLMFoCiUkCbfT-kaF53DgRYt0cnVUVU0/edit';

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function classifyLink(label, url) {
  const lowerUrl = url.toLowerCase();
  const lowerLabel = label.toLowerCase();
  if (lowerUrl.includes('x.com/') || lowerUrl.includes('twitter.com/')) return 'x';
  if (lowerUrl.includes('github.com/')) return 'github';
  if (lowerUrl.includes('huggingface.co/')) return 'huggingface';
  if (lowerUrl.includes('arxiv.org') || lowerLabel.includes('paper')) return 'paper';
  if (lowerUrl.includes('blog.') || lowerLabel.includes('blog')) return 'blog';
  return 'other';
}

function parseMarkdownLinks(sourceLine) {
  const links = [];
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  let match;
  while ((match = linkRegex.exec(sourceLine)) !== null) {
    const label = match[1].replace(/\\_/g, '_').trim();
    const url = match[2].trim();
    links.push({ label, url, kind: classifyLink(label, url) });
  }
  // Catch inline bare GitHub repo references like `Repo: \`alesha-pro/machine-code-llm-battle\``
  const repoMatch = sourceLine.match(/Repo:\s*`([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)`/);
  if (repoMatch) {
    const repo = repoMatch[1];
    const url = `https://github.com/${repo}`;
    if (!links.some((l) => l.url === url)) {
      links.push({ label: `GitHub: ${repo}`, url, kind: 'github' });
    }
  }
  return links;
}

function extractStatusId(links) {
  for (const link of links) {
    const m = link.url.match(/status\/(\d+)/);
    if (m) return m[1];
  }
  return null;
}

function extractHandle(sourceLine) {
  const m = sourceLine.match(/@([A-Za-z0-9_\\]+)/);
  return m ? `@${m[1].replace(/\\/g, '')}` : undefined;
}

function extractPostDate(sourceLine, fallbackDate) {
  const m = sourceLine.match(/\((\d{4}-\d{2}-\d{2})\)/);
  return m ? m[1] : fallbackDate;
}

function parseLeadingLabel(rawText, allowedValues, fallback) {
  const clean = rawText.replace(/\*\*/g, '').trim();
  for (const val of allowedValues) {
    if (clean.toLowerCase().startsWith(val.toLowerCase())) {
      return val;
    }
  }
  return fallback;
}

function stripMarkdownFormatting(text) {
  return text
    .replace(/\\~/g, '~')
    .replace(/\\_/g, '_')
    .replace(/\*\*/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function inferFallbackClassification(title, summary, novelty, businessValue) {
  const blob = `${title} ${summary}`.toLowerCase();
  let layer = 'L2';
  if (/jetbrains|openrouter|pricing|market|signal|advice|era/.test(blob)) {
    layer = 'L4';
  } else if (/agent skill|antigravity|workflow|multi-model|swarm|team/.test(blob)) {
    layer = 'L3';
  } else if (/uefi|assembly|x86|cuda|distill|kernel|cloudflare|analytics engine/.test(blob)) {
    layer = 'L1';
  }

  let goal = 'accuracy';
  if (/cost|price|cheap|\$|22 ms|faster|speed|latency|s3|cache/.test(blob)) {
    goal = 'cost';
  } else if (/scale|million|enterprise|governance|eval|strategy|restructur/.test(blob)) {
    goal = 'scale';
  }

  const readiness =
    novelty === 'Yes' && !/apache-2\.0|open-sourced|production/.test(blob)
      ? 'Frontier R&D'
      : businessValue === 'Very High' || /apache-2\.0|open-source/.test(blob)
        ? 'Adopt Now'
        : 'Frontier R&D';

  return { layer, goal, readiness };
}

export function parseDigestMarkdown(markdown, enrichment = {}) {
  const sections = markdown.split(/^## (\d{4}-\d{2}-\d{2})[^\n]*$/m);
  const items = [];
  const usedIds = new Set();

  for (let i = 1; i < sections.length; i += 2) {
    const digestDate = sections[i].trim();
    const sectionBody = sections[i + 1] || '';
    const entries = sectionBody.split(/^### \d+\.\s+(.+)$/m);

    for (let j = 1; j < entries.length; j += 2) {
      const rawTitle = entries[j].trim();
      const body = entries[j + 1] || '';

      const getBullet = (prefixRegex) => {
        const lines = body.split('\n');
        const idx = lines.findIndex((line) => prefixRegex.test(line));
        if (idx === -1) return '';
        return lines[idx].replace(prefixRegex, '').trim();
      };

      const sourceLine = getBullet(/^-\s+\*\*Source:\*\*\s*/);
      const summaryLine = getBullet(/^-\s+\*\*Summary:\*\*\s*/);
      const noveltyLine = getBullet(/^-\s+\*\*1\.\s+Is it new AI tech\?\*\*\s*/);
      const valueLine = getBullet(/^-\s+\*\*2\.\s+Business Value:\*\*\s*/);
      const peopleLine = getBullet(/^-\s+\*\*3\.\s+People Behind It:\*\*\s*/);

      const links = parseMarkdownLinks(sourceLine);
      const statusId = extractStatusId(links);
      const handle = extractHandle(sourceLine);
      const postDate = extractPostDate(sourceLine, digestDate);

      const novelty = parseLeadingLabel(noveltyLine, ['Yes', 'Partially', 'No'], 'No');
      const businessValue = parseLeadingLabel(
        valueLine.replace(/–/g, '-'),
        ['Very High', 'Medium-High', 'High', 'Medium', 'Low'],
        'Medium'
      );

      const meta = (statusId && enrichment[statusId]) || null;
      const fallback = inferFallbackClassification(rawTitle, summaryLine, novelty, businessValue);

      let id = meta?.id || slugify(rawTitle);
      if (usedIds.has(id)) {
        id = `${id}-${digestDate}`;
      }
      usedIds.add(id);

      const authorMatch = rawTitle.match(/^([^—–-]+?)\s+[—–-]\s+/);
      const author = stripMarkdownFormatting(
        authorMatch ? authorMatch[1].trim() : handle || 'Curated Source'
      );
      const cleanTitle = stripMarkdownFormatting(rawTitle);

      const cleanSummary = stripMarkdownFormatting(summaryLine);
      const firstSentence = cleanSummary.split(/(?<=[.!?])\s+/)[0] || cleanSummary;

      items.push({
        id,
        statusId: statusId || undefined,
        date: digestDate,
        postDate,
        title: cleanTitle,
        shortTitle: meta?.shortTitle || cleanTitle.slice(0, 26),
        author,
        handle,
        layer: meta?.layer || fallback.layer,
        goal: meta?.goal || fallback.goal,
        readiness: meta?.readiness || fallback.readiness,
        solves: meta?.solves || firstSentence,
        synergyNote:
          meta?.synergyNote ||
          `Connects within ${meta?.layer || fallback.layer} to support adjacent AI stack capabilities.`,
        relatedIds: Array.isArray(meta?.relatedIds) ? meta.relatedIds : [],
        summary: cleanSummary,
        novelty,
        noveltyDetail: stripMarkdownFormatting(noveltyLine),
        businessValue,
        businessValueDetail: stripMarkdownFormatting(valueLine),
        peopleBehindIt: stripMarkdownFormatting(peopleLine),
        links
      });
    }
  }

  // Validate relatedIds against existing item IDs
  const validIds = new Set(items.map((it) => it.id));
  for (const item of items) {
    item.relatedIds = item.relatedIds.filter((rid) => validIds.has(rid) && rid !== item.id);
  }

  return {
    generatedAt: new Date().toISOString(),
    docUrl: DOC_URL,
    totalCount: items.length,
    dates: [...new Set(items.map((i) => i.date))].sort().reverse(),
    items
  };
}

// Run when invoked directly via CLI
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const inputArgIdx = process.argv.indexOf('--input');
  const inputPath =
    inputArgIdx !== -1 && process.argv[inputArgIdx + 1]
      ? process.argv[inputArgIdx + 1]
      : DEFAULT_DIGEST_PATH;

  const markdown = fs.readFileSync(inputPath, 'utf8');
  const enrichment = fs.existsSync(ENRICHMENT_PATH)
    ? JSON.parse(fs.readFileSync(ENRICHMENT_PATH, 'utf8'))
    : {};

  const result = parseDigestMarkdown(markdown, enrichment);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(result, null, 2)}\n`, 'utf8');

  console.log(
    `Synced ${result.totalCount} solutions across ${result.dates.length} digest dates -> ${OUTPUT_PATH}`
  );
}
