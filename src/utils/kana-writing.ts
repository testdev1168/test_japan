import type { Word } from '../types/index.ts';
import { HIRAGANA, KATAKANA, type KanaChar } from '../data/kana.ts';

const DAKUTEN_MAP: Record<string, string> = {
  か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご',
  さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ',
  た: 'だ', ち: 'ぢ', つ: 'づ', て: 'で', と: 'ど',
  は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ', う: 'ゔ',
  カ: 'ガ', キ: 'ギ', ク: 'グ', ケ: 'ゲ', コ: 'ゴ',
  サ: 'ザ', シ: 'ジ', ス: 'ズ', セ: 'ゼ', ソ: 'ゾ',
  タ: 'ダ', チ: 'ヂ', ツ: 'ヅ', テ: 'デ', ト: 'ド',
  ハ: 'バ', ヒ: 'ビ', フ: 'ブ', ヘ: 'ベ', ホ: 'ボ', ウ: 'ヴ',
};

const HANDAKUTEN_MAP: Record<string, string> = {
  は: 'ぱ', ひ: 'ぴ', ふ: 'ぷ', へ: 'ぺ', ほ: 'ぽ',
  ハ: 'パ', ヒ: 'ピ', フ: 'プ', ヘ: 'ペ', ホ: 'ポ',
};

const SMALL_KANA_MAP: Record<string, string> = {
  あ: 'ぁ', い: 'ぃ', う: 'ぅ', え: 'ぇ', お: 'ぉ',
  つ: 'っ', や: 'ゃ', ゆ: 'ゅ', よ: 'ょ', わ: 'ゎ',
  ア: 'ァ', イ: 'ィ', ウ: 'ゥ', エ: 'ェ', オ: 'ォ',
  ツ: 'ッ', ヤ: 'ャ', ユ: 'ュ', ヨ: 'ョ', ワ: 'ヮ',
};

const BASIC_KANA = new Map([...HIRAGANA, ...KATAKANA].map((character) => [character.kana, character]));

function deriveCharacters(map: Record<string, string>, additionalStrokes: number): KanaChar[] {
  return Object.entries(map).map(([base, kana]) => {
    const source = BASIC_KANA.get(base);
    if (!source) throw new Error(`Missing base kana: ${base}`);
    return {
      kana,
      ko: '',
      romaji: '',
      row: '',
      col: '',
      strokeCount: source.strokeCount + additionalStrokes,
      strokes: [],
    };
  });
}

const EXTENDED_KANA: KanaChar[] = [
  ...deriveCharacters(DAKUTEN_MAP, 2),
  ...deriveCharacters(HANDAKUTEN_MAP, 1),
  ...deriveCharacters(SMALL_KANA_MAP, 0),
  { kana: 'ー', ko: '', romaji: '', row: '', col: '', strokeCount: 1, strokes: [] },
];

const WRITING_KANA = new Map([...HIRAGANA, ...KATAKANA, ...EXTENDED_KANA].map((character) => [character.kana, character]));

function getReading(word: Pick<Word, 'kanaReading'>): string {
  return word.kanaReading.split('／')[0] ?? '';
}

export function getWritingCharacters(word: Pick<Word, 'kanaReading'>): KanaChar[] {
  return Array.from(getReading(word))
    .map((kana) => WRITING_KANA.get(kana))
    .filter((candidate): candidate is KanaChar => !!candidate);
}

export function countSkippedWritingCharacters(word: Pick<Word, 'kanaReading'>): number {
  return Math.max(0, Array.from(getReading(word)).length - getWritingCharacters(word).length);
}
