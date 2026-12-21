// 전 단어 예문 범위·대상어 포함·빈칸 생성·문자 무결성을 검사하는 스크립트
import { writeFile } from 'node:fs/promises';
import { ALL_WORDS } from '../../src/data/index.ts';
import { createQuestion } from '../../src/utils/practice.ts';

const findings = [];
let reviewedExamples = 0;
let draftExamples = 0;
let clozeQuestions = 0;

for (const word of ALL_WORDS) {
  if (word.examples.length === 0) findings.push(`${word.id}: 예문이 없습니다.`);
  for (const [index, example] of word.examples.entries()) {
    const label = `${word.id}:example:${index}`;
    if (!example.japanese.trim() || !example.korean.trim()) findings.push(`${label}: 예문 또는 번역이 비어 있습니다.`);
    if (!['ai_reviewed', 'ai_draft'].includes(example.reviewStatus)) findings.push(`${label}: 검토 상태가 없습니다.`);
    if (example.reviewStatus === 'ai_reviewed') reviewedExamples += 1;
    if (example.reviewStatus === 'ai_draft') draftExamples += 1;
    if (/[\uac00-\ud7af\u0400-\u04ff\ufffd]/.test(example.japanese)) findings.push(`${label}: 일본어 예문에 한글·키릴 문자 또는 깨진 문자가 있습니다.`);
    if (/[\u0400-\u04ff\ufffd]/.test(example.korean)) findings.push(`${label}: 한국어 번역에 키릴 문자 또는 깨진 문자가 있습니다.`);
    const candidates = [word.japanese, ...word.kanaReading.split('／')];
    if (!candidates.some((candidate) => candidate && example.japanese.includes(candidate))) findings.push(`${label}: 대상 단어나 읽기가 예문에 없습니다.`);
  }
  const question = createQuestion(word, 'cloze', ALL_WORDS, `coverage-${word.id}`);
  if (question.kind === 'cloze') clozeQuestions += 1;
  else findings.push(`${word.id}: 빈칸 문제를 만들 수 없습니다.`);
}

const totalExamples = ALL_WORDS.reduce((sum, word) => sum + word.examples.length, 0);
if (reviewedExamples !== 88) findings.push(`기존 검토 예문 수가 88이 아닙니다: ${reviewedExamples}`);
if (draftExamples !== 365) findings.push(`신규 초안 예문 수가 365가 아닙니다: ${draftExamples}`);
const report = {
  valid: findings.length === 0,
  totalWords: ALL_WORDS.length,
  totalExamples,
  reviewedExamples,
  draftExamples,
  clozeQuestions,
  note: '구조·대상어·빈칸 생성·문자 자동 검사이며 번역 품질이나 원어민 검수를 의미하지 않습니다.',
  findings,
};
await writeFile(new URL('../../reports/example-coverage.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (!report.valid) process.exitCode = 1;
