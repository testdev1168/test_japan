import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

export const DEFAULT_DICTIONARY_SOURCES = [
  'https://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz',
  'https://raw.githubusercontent.com/eagleflo/jisho/main/JMdict_e.gz',
];

async function fileSha256(filePath) {
  return createHash('sha256').update(await readFile(filePath)).digest('hex');
}

export async function ensureDictionary(cacheDirectory, sources = DEFAULT_DICTIONARY_SOURCES) {
  await mkdir(cacheDirectory, { recursive: true });
  const filePath = join(cacheDirectory, 'JMdict_e.gz');
  const metaPath = join(cacheDirectory, 'dictionary-meta.json');
  try {
    const [file, meta] = await Promise.all([readFile(filePath), readFile(metaPath, 'utf8')]);
    if (file[0] === 0x1f && file[1] === 0x8b) {
      return { filePath, ...JSON.parse(meta), sha256: createHash('sha256').update(file).digest('hex') };
    }
  } catch {}

  const errors = [];
  for (const sourceUrl of sources) {
    try {
      const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(120000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer[0] !== 0x1f || buffer[1] !== 0x8b) throw new Error('Not a gzip file');
      await writeFile(filePath, buffer);
      const meta = {
        sourceUrl,
        downloadedAt: new Date().toISOString(),
        sha256: createHash('sha256').update(buffer).digest('hex'),
      };
      await writeFile(metaPath, JSON.stringify(meta, null, 2) + '\n');
      return { filePath, ...meta };
    } catch (error) {
      errors.push(`${sourceUrl}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  throw new Error(`JMdict 다운로드에 실패했습니다.\n${errors.join('\n')}`);
}

function decodeXml(value) {
  return String(value ?? '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function tagValues(xml, tag) {
  const expression = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'g');
  return [...xml.matchAll(expression)].map((match) => decodeXml(match[1]).trim());
}

function parseEntry(xml, targets, entriesByTarget) {
  const id = tagValues(xml, 'ent_seq')[0] ?? '';
  const expressions = tagValues(xml, 'keb');
  const readings = tagValues(xml, 'reb');
  const pos = tagValues(xml, 'pos').map((value) => value.replace(/^&/, '').replace(/;$/, ''));
  const glosses = tagValues(xml, 'gloss');
  const matchingTargets = [...new Set([...expressions, ...readings])].filter((value) => targets.has(value));
  if (!matchingTargets.length) return;
  const entry = { id, expressions, readings, pos, glosses };
  for (const target of matchingTargets) {
    const current = entriesByTarget.get(target) ?? [];
    const matchedAsExpression = expressions.includes(target);
    const matchedAsReading = readings.includes(target);
    const existing = current.find((candidate) => candidate.id === id);
    if (existing) {
      existing.matchedAsExpression ||= matchedAsExpression;
      existing.matchedAsReading ||= matchedAsReading;
    } else {
      current.push({ ...entry, matchedAsExpression, matchedAsReading });
    }
    entriesByTarget.set(target, current);
  }
}

export async function loadDictionaryEntries(filePath, targetValues) {
  const targets = new Set(targetValues);
  const entriesByTarget = new Map();
  const input = createReadStream(filePath).pipe(createGunzip());
  const lines = createInterface({ input, crlfDelay: Infinity });
  let inEntry = false;
  let current = '';

  for await (const line of lines) {
    if (!inEntry && line.includes('<entry>')) {
      inEntry = true;
      current = line;
    } else if (inEntry) {
      current += `\n${line}`;
    }
    if (inEntry && line.includes('</entry>')) {
      parseEntry(current, targets, entriesByTarget);
      inEntry = false;
      current = '';
    }
  }
  return entriesByTarget;
}

function matchesExpression(entry, target) {
  if (!/[\u3400-\u9fff]/.test(target)) return true;
  const expressionMatch = entry.matchedAsExpression ?? entry.expressions.includes(target);
  const readingOnlyEntry = entry.expressions.length === 0 && (entry.matchedAsReading ?? entry.readings.includes(target));
  return expressionMatch || readingOnlyEntry;
}

export function entriesForWord(entriesByTarget, word) {
  const exactEntries = (entriesByTarget.get(word.japanese) ?? []).filter((entry) => matchesExpression(entry, word.japanese));
  if (exactEntries.length) return exactEntries;

  if (word.japanese.length > 2 && word.japanese.endsWith('する')) {
    const stem = word.japanese.slice(0, -2);
    const stemEntries = (entriesByTarget.get(stem) ?? []).filter((entry) => matchesExpression(entry, stem));
    if (stemEntries.length) return stemEntries;
    const readingStem = String(word.kanaReading ?? '').replace(/する$/, '');
    const readingStemEntries = entriesByTarget.get(readingStem) ?? [];
    if (readingStemEntries.length) return readingStemEntries;
  }

  const entries = new Map();
  for (const key of String(word.kanaReading ?? '').split('／').filter(Boolean)) {
    for (const entry of entriesByTarget.get(key) ?? []) entries.set(entry.id, entry);
  }
  return [...entries.values()];
}

export async function dictionaryFileSha256(filePath) {
  return fileSha256(filePath);
}
