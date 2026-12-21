// 아라비아 숫자와 일본 한자 숫자를 비교하는 번역 QA 유틸리티
const DIGITS = {
  '〇': 0, '零': 0, '一': 1, '壹': 1, '二': 2, '弐': 2, '三': 3, '参': 3,
  '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9,
};
const SMALL_UNITS = { '十': 10, '百': 100, '千': 1000 };
const LARGE_UNITS = { '万': 10000, '萬': 10000, '億': 100000000, '兆': 1000000000000 };
const JAPANESE_NUMERAL = /[〇零一壹二弐三参四五六七八九十百千萬万億兆]+/g;

function arabicNumbersIn(value) {
  return (String(value ?? '').normalize('NFKC').match(/\d+(?:[.,]\d+)?/g) ?? [])
    .map((number) => number.replace(/,/g, ''));
}

function parseJapaneseNumber(value) {
  if (value.includes('〇')) {
    return String([...value].map((character) => DIGITS[character] ?? 0).join(''));
  }
  let total = 0;
  let section = 0;
  let current = 0;
  for (const character of value) {
    if (character in DIGITS) {
      current = DIGITS[character];
    } else if (character in SMALL_UNITS) {
      section += (current || 1) * SMALL_UNITS[character];
      current = 0;
    } else if (character in LARGE_UNITS) {
      total += (section + current || 1) * LARGE_UNITS[character];
      section = 0;
      current = 0;
    }
  }
  return String(total + section + current);
}

function japaneseNumbersIn(value) {
  return (String(value ?? '').normalize('NFKC').match(JAPANESE_NUMERAL) ?? [])
    .map(parseJapaneseNumber);
}

function equalNumbers(left, right) {
  const a = [...left].sort();
  const b = [...right].sort();
  return a.length === b.length && a.every((number, index) => number === b[index]);
}

export function sameNumbers(left, right) {
  const leftArabic = arabicNumbersIn(left);
  const rightArabic = arabicNumbersIn(right);
  const leftJapanese = japaneseNumbersIn(left);
  const rightJapanese = japaneseNumbersIn(right);

  if (leftArabic.length > 0 || rightArabic.length > 0) {
    return equalNumbers([...leftArabic, ...leftJapanese], [...rightArabic, ...rightJapanese]);
  }
  // 한국어 고유어 수사(세 개, 일곱 시)는 기존 검사 범위를 유지한다.
  if (/[가-힣]/.test(`${left}${right}`)) return true;
  return equalNumbers(leftJapanese, rightJapanese);
}
