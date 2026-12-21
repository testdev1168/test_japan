export interface PronunciationExample {
  japanese: string;
  sound: string;
  meaning: string;
}

export interface PronunciationRule {
  id: string;
  title: string;
  marker: string;
  summary: string;
  examples: [PronunciationExample, PronunciationExample];
}

export const PRONUNCIATION_RULES: PronunciationRule[] = [
  {
    id: 'long-vowel',
    title: '장음',
    marker: 'ー',
    summary: '앞 모음을 한 박자 더 길게 늘여요. ー를 생략하거나 짧게 읽지 않도록 해요.',
    examples: [
      { japanese: 'コーヒー', sound: 'kōhī', meaning: '커피' },
      { japanese: 'ノート', sound: 'nōto', meaning: '노트' },
    ],
  },
  {
    id: 'small-tsu',
    title: '촉음',
    marker: 'っ・ッ',
    summary: '작은 つ·ツ 다음 자음 앞에서 숨을 짧게 멈췄다가 다음 소리를 또렷하게 내요.',
    examples: [
      { japanese: 'きって', sound: 'kitte', meaning: '우표' },
      { japanese: 'ベッド', sound: 'beddo', meaning: '침대' },
    ],
  },
  {
    id: 'nasal-n',
    title: '발음',
    marker: 'ん',
    summary: '코로 내는 ㄴ 소리예요. バ·マ·パ 행 앞에서는 입술을 다문 ㅁ 소리에 가깝게 들려요.',
    examples: [
      { japanese: 'こんばん', sound: 'konban', meaning: '저녁' },
      { japanese: 'しんぶん', sound: 'shimbun', meaning: '신문' },
    ],
  },
  {
    id: 'voiced-sounds',
    title: '탁음·반탁음',
    marker: '゛・゜',
    summary: '탁점 ゛는 탁음을, 반탁점 ゜는 ぱ 행의 ㅍ 소리를 만들어요. 점도 함께 쓰는 획으로 익혀요.',
    examples: [
      { japanese: 'がっこう', sound: 'gakkō', meaning: '학교' },
      { japanese: 'パン', sound: 'pan', meaning: '빵' },
    ],
  },
  {
    id: 'contracted-sounds',
    title: '요음',
    marker: 'きゃ・しゅ・ちょ',
    summary: 'い단 가나에 작은 ゃ·ゅ·ょ를 붙여 한 음절로 발음해요. 두 글자를 끊어 읽지 않아요.',
    examples: [
      { japanese: 'きゃく', sound: 'kyaku', meaning: '손님' },
      { japanese: 'しゅみ', sound: 'shumi', meaning: '취미' },
    ],
  },
];
