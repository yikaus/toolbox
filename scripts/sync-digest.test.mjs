import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDigestMarkdown } from './sync-digest.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const digestPath = '/Users/amy/.gemini/antigravity/scratch/x-bookmarks-digest/digest.md';
const enrichmentPath = path.join(projectRoot, 'src/data/enrichment.json');

test('parses all 13 bookmarks from digest.md into valid 3D layered solutions', () => {
  const md = fs.readFileSync(digestPath, 'utf8');
  const enrichment = JSON.parse(fs.readFileSync(enrichmentPath, 'utf8'));
  const dataset = parseDigestMarkdown(md, enrichment);

  assert.equal(dataset.totalCount, 13, 'Expected 13 parsed bookmarks');
  assert.deepEqual(dataset.dates, ['2026-12-03', '2026-11-29']);

  const validLayers = new Set(['L1', 'L2', 'L3', 'L4']);
  const validGoals = new Set(['cost', 'accuracy', 'scale']);
  const validReadiness = new Set(['Adopt Now', 'Frontier R&D']);
  const validNovelty = new Set(['Yes', 'Partially', 'No']);
  const validValues = new Set(['Very High', 'High', 'Medium-High', 'Medium', 'Low']);

  const ids = new Set();
  for (const item of dataset.items) {
    assert.ok(item.id.length > 0, 'id should be non-empty');
    assert.ok(!ids.has(item.id), `duplicate id: ${item.id}`);
    ids.add(item.id);

    assert.ok(validLayers.has(item.layer), `invalid layer ${item.layer} on ${item.id}`);
    assert.ok(validGoals.has(item.goal), `invalid goal ${item.goal} on ${item.id}`);
    assert.ok(validReadiness.has(item.readiness), `invalid readiness on ${item.id}`);
    assert.ok(validNovelty.has(item.novelty), `invalid novelty on ${item.id}`);
    assert.ok(validValues.has(item.businessValue), `invalid businessValue on ${item.id}`);
    assert.ok(item.summary.length > 20, `missing summary on ${item.id}`);
    assert.ok(item.peopleBehindIt.length > 10, `missing peopleBehindIt on ${item.id}`);
    assert.ok(item.links.length >= 1, `missing links on ${item.id}`);
  }

  // Verify every layer has at least 2 solutions and every cross-layer link resolves
  for (const layer of validLayers) {
    const count = dataset.items.filter((i) => i.layer === layer).length;
    assert.ok(count >= 2, `Layer ${layer} should have at least 2 solutions, got ${count}`);
  }

  for (const item of dataset.items) {
    for (const relId of item.relatedIds) {
      assert.ok(ids.has(relId), `broken relatedId ${relId} in ${item.id}`);
    }
  }
});
