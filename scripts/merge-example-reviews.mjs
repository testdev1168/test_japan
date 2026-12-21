// 배치별 AI 보조 검토 결과를 기존 번역 증거 CSV에 병합하는 스크립트
import { readFile, writeFile } from 'node:fs/promises';
import { ALL_WORDS } from '../src/data/index.ts';
import { parseCsv, toCsv } from './content-qa/csv.mjs';

const header = ['item_id', 'engine_a', 'engine_b', 'back_translation', 'provider', 'error', 'ai_review_status', 'ai_review_note'];
const reportPath = new URL('../reports/ai-translations.csv', import.meta.url);
const existingRows = parseCsv(await readFile(reportPath, 'utf8'));
const rowsById = new Map(existingRows.map((row) => [row.item_id, row]));
const reviewRows = [];

for (let index = 1; index <= 6; index += 1) {
  const suffix = String(index).padStart(2, '0');
  const batch = JSON.parse(await readFile(new URL(`./content-batches/review-${suffix}.json`, import.meta.url), 'utf8'));
  reviewRows.push(...batch);
}

const wordById = new Map(ALL_WORDS.map((word) => [word.id, word]));
const findings = [];
for (const review of reviewRows) {
  const word = wordById.get(review.wordId);
  const itemId = `${review.wordId}:example:0`;
  if (!word) {
    findings.push(`존재하지 않는 단어 ID: ${review.wordId}`);
    continue;
  }
  if (word.examples[0]?.korean !== review.engineA) findings.push(`최종 번역과 검토 번역이 다른 ID: ${review.wordId}`);
  if (!review.backTranslation) findings.push(`역번역이 없는 ID: ${review.wordId}`);
  if (review.aiReviewStatus !== 'aligned' && !review.aiReviewNote) findings.push(`검토 메모가 없는 ID: ${review.wordId}`);
  rowsById.set(itemId, {
    item_id: itemId,
    engine_a: review.engineA,
    engine_b: '',
    back_translation: review.backTranslation,
    provider: 'AI_DIRECT',
    error: '',
    ai_review_status: review.aiReviewStatus,
    ai_review_note: review.aiReviewNote,
  });
}

const expectedIds = ALL_WORDS.flatMap((word) => word.examples.map((_, index) => `${word.id}:example:${index}`));
const actualIds = [...rowsById.keys()];
const missingIds = expectedIds.filter((id) => !rowsById.has(id));
const extraIds = actualIds.filter((id) => !expectedIds.includes(id));
if (missingIds.length > 0) findings.push(`증거가 없는 예문: ${missingIds.join(', ')}`);
if (extraIds.length > 0) findings.push(`존재하지 않는 예문의 증거: ${extraIds.join(', ')}`);
if (new Set(reviewRows.map((row) => row.wordId)).size !== reviewRows.length) findings.push('검토 결과에 중복 단어 ID가 있습니다.');

if (findings.length > 0) {
  console.error(findings.join('\n'));
  process.exit(1);
}

const orderedRows = expectedIds.map((id) => rowsById.get(id));
await writeFile(reportPath, toCsv(orderedRows, header));
const statusCounts = orderedRows.reduce((counts, row) => {
  counts[row.ai_review_status] = (counts[row.ai_review_status] ?? 0) + 1;
  return counts;
}, {});
console.log(JSON.stringify({ totalExamples: orderedRows.length, newReviewedExamples: reviewRows.length, statusCounts }, null, 2));
