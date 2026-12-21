import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CATEGORIES = new Set([
  '인사·표현', '숫자·수량', '날짜·시간', '가족', '동사', '형용사',
  '일상·사물', '음식', '동물', '장소·여행', '기타',
]);

const REQUIRED_WORD_VALUES = {
  '明後日': { reading: '아삿테', romaji: 'asatte' },
  'エアコン': { reading: '에어컨', romaji: 'eakon' },
  'テーブル': { reading: '테이부루', romaji: 'teeburu' },
  '消防署': { reading: '쇼보쇼', romaji: 'shoubousho' },
  '午前': { reading: '고젠', romaji: 'gozen' },
  '映画館': { reading: '에이가칸', romaji: 'eigakan' },
  '店員': { reading: '텐인', romaji: "ten'in" },
};

const FIELD_RULES = {
  japanese: {
    ruleId: 'japanese_script_mismatch',
    pattern: /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー・々〆ヶ\s]+$/u,
    label: '일본어 표기',
  },
  reading: {
    ruleId: 'reading_script_mismatch',
    pattern: /^[가-힣\s\/·()\-–]+$/u,
    label: '한글 읽기',
  },
  meaning: {
    ruleId: 'meaning_script_mismatch',
    pattern: /^[^\p{Script=Cyrillic}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]+$/u,
    label: '한국어 뜻',
  },
  romaji: {
    ruleId: 'romaji_script_mismatch',
    pattern: /^[a-zA-Z0-9 '\-\/\.]+$/,
    label: '로마자',
  },
};

function finding(ruleId, message, details = {}) {
  return { ruleId, severity: 'error', message, ...details };
}

function inspectUnicode(value, field, line) {
  const findings = [];
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    if (/\p{Script=Cyrillic}/u.test(char)) {
      findings.push(finding('cyrillic_character', `${field}에 키릴 문자 ${char}(U+${code.toString(16).toUpperCase().padStart(4, '0')})가 포함되어 있습니다.`, { field, line, currentValue: value }));
    }
    if (char === '\uFFFD') {
      findings.push(finding('replacement_character', `${field}에 깨진 문자(U+FFFD)가 포함되어 있습니다.`, { field, line, currentValue: value }));
    }
    if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/.test(char) && !(field === 'emoji' && char === '\u200D')) {
      findings.push(finding('invisible_character', `${field}에 비정상적인 보이지 않는 문자(U+${code.toString(16).toUpperCase().padStart(4, '0')})가 포함되어 있습니다.`, { field, line, currentValue: value }));
    }
  }
  return findings;
}

function inspectField(field, value, line) {
  const findings = inspectUnicode(value, field, line);
  if (findings.some((item) => item.ruleId === 'cyrillic_character')) return findings;
  const rule = FIELD_RULES[field];
  if (rule && value && !rule.pattern.test(value)) {
    findings.push(finding(rule.ruleId, `${rule.label}에 허용되지 않는 문자나 스크립트가 포함되어 있습니다: ${value}`, { field, line, currentValue: value }));
  }
  return findings;
}

export function inspectWordRow(line, lineNumber = 1) {
  if (!line.trim() || line.trimStart().startsWith('#')) return [];
  const fields = line.split('|').map((field) => field.trim());
  if (fields.length !== 7) {
    return [finding('invalid_word_row', `단어 행은 7개 필드여야 하지만 ${fields.length}개입니다.`, { line: lineNumber, currentValue: line })];
  }
  const [japanese, reading, meaning, romaji, category, emoji, memorized] = fields;
  const findings = [
    ...inspectField('japanese', japanese, lineNumber),
    ...inspectField('reading', reading, lineNumber),
    ...inspectField('meaning', meaning, lineNumber),
    ...inspectField('romaji', romaji, lineNumber),
    ...inspectUnicode(emoji, 'emoji', lineNumber),
  ];
  if (!CATEGORIES.has(category)) {
    findings.push(finding('unknown_category', `알 수 없는 카테고리입니다: ${category}`, { field: 'category', line: lineNumber, currentValue: category }));
  }
  if (memorized && memorized !== '외움') {
    findings.push(finding('invalid_memorized_value', `외움 필드는 비어 있거나 '외움'이어야 합니다: ${memorized}`, { field: 'memorized', line: lineNumber, currentValue: memorized }));
  }
  const required = REQUIRED_WORD_VALUES[japanese];
  if (required?.reading && reading !== required.reading) {
    findings.push(finding('known_reading_mismatch', `${japanese}의 한글 읽기는 '${required.reading}'이어야 하지만 '${reading}'입니다.`, { field: 'reading', line: lineNumber, currentValue: reading, proposedValue: required.reading }));
  }
  if (required?.romaji && romaji !== required.romaji) {
    findings.push(finding('known_romaji_mismatch', `${japanese}의 로마자는 '${required.romaji}'이어야 하지만 '${romaji}'입니다.`, { field: 'romaji', line: lineNumber, currentValue: romaji, proposedValue: required.romaji }));
  }
  return findings;
}

export function inspectWordData(text) {
  return String(text ?? '').split(/\r?\n/).flatMap((line, index) => inspectWordRow(line, index + 1));
}

function decodeGeneratedValue(value) {
  return value.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
}

export function inspectGeneratedWordData(text) {
  const source = String(text ?? '');
  const findings = [];
  const rowPattern = /\{ id: '((?:\\.|[^'\\])*)', japanese: '((?:\\.|[^'\\])*)', reading: '((?:\\.|[^'\\])*)', meaning: '((?:\\.|[^'\\])*)', romaji: '((?:\\.|[^'\\])*)', category: '((?:\\.|[^'\\])*)', emoji: '((?:\\.|[^'\\])*)', memorized: (true|false) \},/g;
  let match;
  let rowCount = 0;
  while ((match = rowPattern.exec(source)) !== null) {
    rowCount += 1;
    const values = match.slice(2, 8).map(decodeGeneratedValue);
    const [japanese, reading, meaning, romaji, category, emoji] = values;
    const memorized = match[8] === 'true' ? '외움' : '';
    const line = source.slice(0, match.index).split('\n').length;
    findings.push(...inspectWordRow([japanese, reading, meaning, romaji, category, emoji, memorized].join(' | '), line));
  }
  if (rowCount === 0) findings.push(finding('generated_rows_missing', '생성된 단어 행을 찾지 못했습니다.'));
  source.split(/\r?\n/).forEach((line, index) => {
    const lineFindings = inspectUnicode(line, 'generated', index + 1)
      .filter((item) => !item.message.includes('U+200D'));
    findings.push(...lineFindings);
  });
  const unique = new Map();
  for (const item of findings) {
    const key = `${item.line ?? 0}:${item.field ?? ''}:${item.ruleId}:${item.message}`;
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()];
}

export function compareWordData(leftText, rightText) {
  const normalize = (text) => String(text ?? '').split(/\r?\n/).map((line) => line.trimEnd());
  const left = normalize(leftText);
  const right = normalize(rightText);
  const lineCount = Math.max(left.length, right.length);
  for (let index = 0; index < lineCount; index += 1) {
    if (left[index] === right[index]) continue;
    return [finding('data_file_mismatch', `words.txt와 vocab-n5.txt의 ${index + 1}번째 줄이 다릅니다.`, {
      line: index + 1,
      currentValue: left[index] ?? '',
      proposedValue: right[index] ?? '',
    })];
  }
  return [];
}

async function runCli() {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const [words, vocab, generated] = await Promise.all([
    readFile(new URL('../../words.txt', import.meta.url), 'utf8'),
    readFile(new URL('../../vocab-n5.txt', import.meta.url), 'utf8'),
    readFile(new URL('../../src/data/index.ts', import.meta.url), 'utf8'),
  ]);
  const findings = [
    ...inspectWordData(words).map((item) => ({ file: 'words.txt', ...item })),
    ...inspectWordData(vocab).map((item) => ({ file: 'vocab-n5.txt', ...item })),
    ...inspectGeneratedWordData(generated).map((item) => ({ file: 'src/data/index.ts', ...item })),
    ...compareWordData(words, vocab).map((item) => ({ file: 'words.txt ↔ vocab-n5.txt', ...item })),
  ];
  console.log(JSON.stringify({ root, valid: findings.length === 0, findings }, null, 2));
  if (findings.length > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runCli();
}
