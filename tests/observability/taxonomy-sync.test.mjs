import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const root = path.resolve(__dirname, '../..');

const taxonomyPath = path.join(root, 'packages/domain/src/observability/pii-taxonomy.json');
const catalogPath = path.join(root, 'docs/compliance/pii-catalog.md');

/** @returns {import('../../packages/domain/src/observability/pii-taxonomy.js').PiiTaxonomy} */
function loadTaxonomy() {
  return JSON.parse(readFileSync(taxonomyPath, 'utf8'));
}

/**
 * Parse taxonomy-id values from the markdown table in pii-catalog.md.
 * Returns an array of non-empty taxonomy-id strings found in the table.
 * @returns {string[]}
 */
function loadCatalogTaxonomyIds() {
  const content = readFileSync(catalogPath, 'utf8');
  const lines = content.split('\n');

  // Find the header line that contains 'taxonomy-id'
  const headerIndex = lines.findIndex((line) => line.includes('taxonomy-id'));
  if (headerIndex === -1) {
    throw new Error('pii-catalog.md: no table header containing "taxonomy-id" found');
  }

  // Determine which column index is taxonomy-id
  const headerCells = lines[headerIndex]
    .split('|')
    .map((c) => c.trim())
    .filter((c) => c !== '');
  const taxIdColIndex = headerCells.findIndex((c) => c.toLowerCase() === 'taxonomy-id');
  if (taxIdColIndex === -1) {
    throw new Error('pii-catalog.md: "taxonomy-id" column not found in header');
  }

  // Collect taxonomy-id values from all subsequent data rows (skip separator row)
  const ids = [];
  for (let i = headerIndex + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('|')) continue; // not a table row
    const cells = line
      .split('|')
      .map((c) => c.trim())
      .filter((c) => c !== '');
    // Skip separator rows (contain only dashes/colons)
    if (cells.every((c) => /^[-: ]+$/.test(c))) continue;
    const rawId = cells[taxIdColIndex] ?? '';
    // Strip markdown backticks
    const id = rawId.replace(/`/g, '').trim();
    if (id !== '') {
      ids.push(id);
    }
  }
  return ids;
}

describe('PII taxonomy ↔ catalog sync', () => {
  const taxonomy = loadTaxonomy();
  const catalogIds = loadCatalogTaxonomyIds();
  const taxonomyIds = taxonomy.map((e) => e.id);

  it('every catalog taxonomy-id has a matching JSON entry id', () => {
    for (const id of catalogIds) {
      assert.ok(
        taxonomyIds.includes(id),
        `catalog references taxonomy-id "${id}" but no entry with that id exists in pii-taxonomy.json`,
      );
    }
  });

  it('every JSON entry id appears in the catalog', () => {
    for (const id of taxonomyIds) {
      assert.ok(
        catalogIds.includes(id),
        `pii-taxonomy.json entry id="${id}" is not referenced in pii-catalog.md`,
      );
    }
  });

  it('every JSON entry has at least one non-empty string in fieldPatterns', () => {
    for (const entry of taxonomy) {
      assert.ok(
        Array.isArray(entry.fieldPatterns) && entry.fieldPatterns.length > 0,
        `entry id="${entry.id}" has empty or missing fieldPatterns`,
      );
      for (const pattern of entry.fieldPatterns) {
        assert.ok(
          typeof pattern === 'string' && pattern.trim() !== '',
          `entry id="${entry.id}" has a blank or non-string value in fieldPatterns`,
        );
      }
    }
  });
});
