import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_WORDS } from '../../src/data/index.ts';
import { parseCsv, toCsv } from './csv.mjs';
import { ensureDictionary, loadDictionaryEntries, entriesForWord } from './dictionary.mjs';
import { inspectExample, inspectReading } from './rules.mjs';
import { compareWordData, inspectGeneratedWordData, inspectWordData } from './integrity.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const reportsDirectory = join(root, 'reports');
const args = Object.fromEntries(process.argv.slice(2).map((argument) => {
  const [key, value = 'true'] = argument.replace(/^--/, '').split('=');
  return [key, value];
}));

async function loadTranslations(filePath) {
  if (!filePath) return new Map();
  const rows = parseCsv(await readFile(join(root, filePath), 'utf8'));
  return new Map(rows.map((row) => [row.item_id, {
    engineA: row.engine_a ?? '',
    engineB: row.engine_b ?? '',
    backTranslation: row.back_translation ?? '',
    provider: row.provider ?? '',
    error: row.error ?? '',
    aiReviewStatus: row.ai_review_status ?? '',
    aiReviewNote: row.ai_review_note ?? '',
  }]));
}

function highestSeverity(findings) {
  if (findings.some((item) => item.severity === 'error')) return 'error';
  if (findings.some((item) => item.severity === 'warning')) return 'warning';
  if (findings.some((item) => item.severity === 'info')) return 'info';
  return 'none';
}

function makeIntegrityRow(itemId, file, finding) {
  return {
    itemId,
    itemType: 'integrity',
    wordId: '',
    japanese: '',
    field: file,
    currentValue: finding?.currentValue ?? '',
    proposedValue: finding?.proposedValue ?? '',
    status: finding ? (finding.severity === 'error' ? 'conflict' : 'review_needed') : 'integrity_checked',
    severity: finding?.severity ?? 'none',
    ruleIds: finding?.ruleId ?? '',
    dictionaryEntryIds: '',
    posCodes: '',
    engineA: '',
    engineB: '',
    backTranslation: '',
    provider: 'Unicode / word-data rules',
    aiReviewStatus: '',
    aiReviewNote: '',
    notes: finding?.message ?? '스크립트·필드·원문 일치 검사를 통과했습니다.',
    findings: finding ? [finding] : [],
  };
}

await mkdir(reportsDirectory, { recursive: true });
const sources = process.env.JMDICT_URL ? [process.env.JMDICT_URL] : undefined;
const dictionary = await ensureDictionary(join(root, '.cache'), sources);
const targetValues = ALL_WORDS.flatMap((word) => {
  const readings = String(word.kanaReading).split('／');
  const isSuruComposite = word.japanese.length > 2 && word.japanese.endsWith('する');
  return [
    word.japanese,
    ...readings,
    ...(isSuruComposite ? [word.japanese.slice(0, -2), ...readings.map((reading) => reading.replace(/する$/, ''))] : []),
  ];
});
const entriesByTarget = await loadDictionaryEntries(dictionary.filePath, targetValues);
const translations = await loadTranslations(args.translations);
const rows = [];
const translationInput = [];
const [wordsSource, vocabSource, generatedSource] = await Promise.all([
  readFile(join(root, 'words.txt'), 'utf8'),
  readFile(join(root, 'vocab-n5.txt'), 'utf8'),
  readFile(join(root, 'src/data/index.ts'), 'utf8'),
]);
const integritySources = [
  { file: 'words.txt', findings: inspectWordData(wordsSource) },
  { file: 'vocab-n5.txt', findings: inspectWordData(vocabSource) },
  { file: 'src/data/index.ts', findings: inspectGeneratedWordData(generatedSource) },
  { file: 'words.txt ↔ vocab-n5.txt', findings: compareWordData(wordsSource, vocabSource) },
];
for (const source of integritySources) {
  if (source.findings.length === 0) {
    rows.push(makeIntegrityRow(`integrity:${source.file}`, source.file));
    continue;
  }
  for (const [index, finding] of source.findings.entries()) {
    rows.push(makeIntegrityRow(`integrity:${source.file}:${finding.line ?? index + 1}:${finding.ruleId}`, source.file, finding));
  }
}

for (const word of ALL_WORDS) {
  const reading = inspectReading(word, entriesForWord(entriesByTarget, word));
  rows.push({
    itemId: `${word.id}:reading`,
    itemType: 'reading',
    wordId: word.id,
    japanese: word.japanese,
    field: 'kanaReading / partOfSpeech',
    currentValue: `${word.kanaReading} | ${word.partOfSpeech}`,
    proposedValue: reading.proposedReadings.join(' / '),
    status: reading.status,
    severity: highestSeverity(reading.findings),
    ruleIds: [...new Set(reading.findings.map((item) => item.ruleId))].join(' '),
    dictionaryEntryIds: reading.dictionaryEntryIds.join(' '),
    posCodes: reading.posCodes.join(' '),
    engineA: '',
    engineB: '',
    backTranslation: '',
    provider: 'JMdict',
    notes: reading.findings.map((item) => item.message).join(' '),
    findings: reading.findings,
  });

  for (const [index, example] of word.examples.entries()) {
    const itemId = `${word.id}:example:${index}`;
    const translation = translations.get(itemId);
    const result = inspectExample(word, example, translation);
    const findings = [...result.findings];
    if (translation?.provider === 'AI_DIRECT') {
      if (!['aligned', 'corrected', 'review_needed'].includes(translation.aiReviewStatus)) {
        findings.push({ ruleId: 'current_translation_review_missing', severity: 'warning', message: 'AI 직접 번역과 기존 한국어 번역의 비교 판정이 없습니다.' });
      } else if (translation.aiReviewStatus === 'corrected') {
        findings.push({ ruleId: 'current_translation_corrected', severity: 'info', message: translation.aiReviewNote || '기존 한국어 번역을 AI 검토 결과에 맞춰 수정했습니다.' });
      } else if (translation.aiReviewStatus === 'review_needed') {
        findings.push({ ruleId: 'current_translation_review_needed', severity: 'warning', message: translation.aiReviewNote || '기존 한국어 번역은 추가 검토가 필요합니다.' });
      }
    }
    if (translation?.error) findings.push({ ruleId: 'translation_provider_error', severity: 'warning', message: translation.error });
    const hasError = findings.some((item) => item.severity === 'error');
    const hasWarning = findings.some((item) => item.severity === 'warning');
    const status = hasError ? 'conflict' : hasWarning ? 'review_needed' : 'machine_checked';
    rows.push({
      itemId,
      itemType: 'example',
      wordId: word.id,
      japanese: word.japanese,
      field: `examples[${index}]`,
      currentValue: `${example.japanese} | ${example.korean}`,
      proposedValue: translation?.engineA ?? '',
      status,
      severity: highestSeverity(findings),
      ruleIds: [...new Set(findings.map((item) => item.ruleId))].join(' '),
      dictionaryEntryIds: '',
      posCodes: '',
      engineA: translation?.engineA ?? '',
      engineB: translation?.engineB ?? '',
      backTranslation: translation?.backTranslation ?? '',
      provider: translation?.provider ?? '',
      aiReviewStatus: translation?.aiReviewStatus ?? '',
      aiReviewNote: translation?.aiReviewNote ?? '',
      notes: findings.map((item) => item.message).join(' '),
      findings,
      metrics: result.metrics,
    });
    translationInput.push({
      item_id: itemId,
      word_id: word.id,
      japanese: word.japanese,
      source_text: example.japanese,
      current_translation: example.korean,
      source_lang: 'ja',
      target_lang: 'ko',
    });
  }
}

const statusCounts = {};
const ruleCounts = {};
for (const row of rows) {
  const key = `${row.itemType}:${row.status}`;
  statusCounts[key] = (statusCounts[key] ?? 0) + 1;
  for (const ruleId of row.ruleIds.split(' ').filter(Boolean)) {
    ruleCounts[ruleId] = (ruleCounts[ruleId] ?? 0) + 1;
  }
}

const aiReviewStatusCounts = {};
for (const translation of translations.values()) {
  if (translation.provider !== 'AI_DIRECT') continue;
  const key = translation.aiReviewStatus || 'missing';
  aiReviewStatusCounts[key] = (aiReviewStatusCounts[key] ?? 0) + 1;
}

const summary = {
  generatedAt: new Date().toISOString(),
  totalWords: ALL_WORDS.length,
  totalExamples: translationInput.length,
  totalItems: rows.length,
  translatedItems: translations.size,
  dictionary: {
    sourceUrl: dictionary.sourceUrl,
    downloadedAt: dictionary.downloadedAt,
    sha256: dictionary.sha256,
  },
  statusCounts,
  ruleCounts,
  aiReviewStatusCounts,
};

const csvHeader = [
  'item_id', 'item_type', 'word_id', 'japanese', 'field', 'current_value', 'proposed_value',
  'status', 'severity', 'rule_ids', 'dictionary_entry_ids', 'pos_codes',
  'engine_a', 'engine_b', 'back_translation', 'provider', 'ai_review_status', 'ai_review_note', 'notes',
];
const csvRows = rows.map((row) => ({
  item_id: row.itemId,
  item_type: row.itemType,
  word_id: row.wordId,
  japanese: row.japanese,
  field: row.field,
  current_value: row.currentValue,
  proposed_value: row.proposedValue,
  status: row.status,
  severity: row.severity,
  rule_ids: row.ruleIds,
  dictionary_entry_ids: row.dictionaryEntryIds,
  pos_codes: row.posCodes,
  engine_a: row.engineA,
  engine_b: row.engineB,
  back_translation: row.backTranslation,
  provider: row.provider,
  ai_review_status: row.aiReviewStatus,
  ai_review_note: row.aiReviewNote,
  notes: row.notes,
}));
const csv = toCsv(csvRows, csvHeader);

await Promise.all([
  writeFile(join(reportsDirectory, 'content-review.json'), JSON.stringify({ summary, rows }, null, 2) + '\n'),
  writeFile(join(reportsDirectory, 'content-review-summary.json'), JSON.stringify(summary, null, 2) + '\n'),
  writeFile(join(reportsDirectory, 'content-review.csv'), csv),
  writeFile(join(reportsDirectory, 'translation-input.csv'), toCsv(translationInput, ['item_id', 'word_id', 'japanese', 'source_text', 'current_translation', 'source_lang', 'target_lang'])),
]);

console.log(JSON.stringify(summary, null, 2));
if (args['fail-on-conflict'] === 'true' && Object.entries(statusCounts).some(([key, count]) => key.endsWith(':conflict') && count > 0)) {
  process.exitCode = 1;
}
