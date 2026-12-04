// 가나 데이터 — 히라가나/가타카나 46자 + 획순 정보
export interface KanaChar {
  kana: string;
  ko: string; // 한글 발음
  romaji: string;
  row: string; // あ단, か단...
  col: string; // あ, い, う...
  strokes?: string[]; // 획순 SVG path (있는 경우)
  tip?: string; // 쓰기 팁
}

export const KANA_ROWS = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
export const KANA_COLS = ['あ', 'い', 'う', 'え', 'お'];

const HIRAGANA_BASE: Array<[string, string, string]> = [
  ['あ', '아', 'a'], ['い', '이', 'i'], ['う', '우', 'u'], ['え', '에', 'e'], ['お', '오', 'o'],
  ['か', '카', 'ka'], ['き', '키', 'ki'], ['く', '쿠', 'ku'], ['け', '케', 'ke'], ['こ', '코', 'ko'],
  ['さ', '사', 'sa'], ['し', '시', 'shi'], ['す', '스', 'su'], ['せ', '세', 'se'], ['そ', '소', 'so'],
  ['た', '타', 'ta'], ['ち', '치', 'chi'], ['つ', '츠', 'tsu'], ['て', '테', 'te'], ['と', '토', 'to'],
  ['な', '나', 'na'], ['に', '니', 'ni'], ['ぬ', '누', 'nu'], ['ね', '네', 'ne'], ['の', '노', 'no'],
  ['は', '하', 'ha'], ['ひ', '히', 'hi'], ['ふ', '후', 'fu'], ['へ', '헤', 'he'], ['ほ', '호', 'ho'],
  ['ま', '마', 'ma'], ['み', '미', 'mi'], ['む', '무', 'mu'], ['め', '메', 'me'], ['も', '모', 'mo'],
  ['や', '야', 'ya'], ['ゆ', '유', 'yu'], ['よ', '요', 'yo'],
  ['ら', '라', 'ra'], ['り', '리', 'ri'], ['る', '루', 'ru'], ['れ', '레', 're'], ['ろ', '로', 'ro'],
  ['わ', '와', 'wa'], ['を', '오(를)', 'wo'], ['ん', '응', 'n'],
];

const KATAKANA_MAP: Record<string, string> = {
  あ: 'ア', い: 'イ', う: 'ウ', え: 'エ', お: 'オ',
  か: 'カ', き: 'キ', く: 'ク', け: 'ケ', こ: 'コ',
  さ: 'サ', し: 'シ', す: 'ス', せ: 'セ', そ: 'ソ',
  た: 'タ', ち: 'チ', つ: 'ツ', て: 'テ', と: 'ト',
  な: 'ナ', に: 'ニ', ぬ: 'ヌ', ね: 'ネ', の: 'ノ',
  は: 'ハ', ひ: 'ヒ', ふ: 'フ', へ: 'ヘ', ほ: 'ホ',
  ま: 'マ', み: 'ミ', む: 'ム', め: 'メ', も: 'モ',
  や: 'ヤ', ゆ: 'ユ', よ: 'ヨ',
  ら: 'ラ', り: 'リ', る: 'ル', れ: 'レ', ろ: 'ロ',
  わ: 'ワ', を: 'ヲ', ん: 'ン',
};

// row/col 정보가 포함된 정확한 가나 배열 생성
function buildKanaAccurate(base: Array<[string, string, string]>, katakana: boolean): KanaChar[] {
  const result: KanaChar[] = [];

  for (let i = 0; i < base.length; i++) {
    const [h, ko, romaji] = base[i];
    let row = '';
    let col = '';
    if (i < 5) { row = 'あ'; col = KANA_COLS[i]; }
    else if (i < 10) { row = 'か'; col = KANA_COLS[i - 5]; }
    else if (i < 15) { row = 'さ'; col = KANA_COLS[i - 10]; }
    else if (i < 20) { row = 'た'; col = KANA_COLS[i - 15]; }
    else if (i < 25) { row = 'な'; col = KANA_COLS[i - 20]; }
    else if (i < 30) { row = 'は'; col = KANA_COLS[i - 25]; }
    else if (i < 35) { row = 'ま'; col = KANA_COLS[i - 30]; }
    else if (i < 38) { row = 'や'; col = ['あ', 'う', 'お'][i - 35]; }
    else if (i < 43) { row = 'ら'; col = KANA_COLS[i - 38]; }
    else if (i < 45) { row = 'わ'; col = ['あ', 'お'][i - 43]; }
    else { row = 'わ'; col = ''; }

    result.push({
      kana: katakana ? (KATAKANA_MAP[h] ?? h) : h,
      ko,
      romaji,
      row,
      col,
    });
  }
  return result;
}

export const HIRAGANA: KanaChar[] = buildKanaAccurate(HIRAGANA_BASE, false);
export const KATAKANA: KanaChar[] = buildKanaAccurate(HIRAGANA_BASE, true);

export function kanaOfRow(chars: KanaChar[], row: string): KanaChar[] {
  return chars.filter((c) => c.row === row);
}
