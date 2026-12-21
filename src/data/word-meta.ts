// 단어 읽기·품사·예문 메타데이터를 보강하는 모듈
import type { PartOfSpeech, Word, WordExample, WordSeed } from '../types/index.ts';
import { EXPANDED_AI_DRAFT_EXAMPLES } from './example-drafts/index.ts';

const KANA_TOKENS: Record<string, string> = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  sa: 'さ', shi: 'し', su: 'す', se: 'せ', so: 'そ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ',
  za: 'ざ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  ta: 'た', chi: 'ち', tsu: 'つ', te: 'て', to: 'と',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ',
  da: 'だ', de: 'で', do: 'ど',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  ha: 'は', hi: 'ひ', fu: 'ふ', he: 'へ', ho: 'ほ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  wa: 'わ', wo: 'を', n: 'ん',
};

const TOKENS_BY_LENGTH = Object.keys(KANA_TOKENS).sort((a, b) => b.length - a.length);

function romajiPhraseToKana(phrase: string): string {
  const normalized = phrase
    .toLowerCase()
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ē/g, 'ei');
  let result = '';
  let index = 0;

  while (index < normalized.length) {
    const char = normalized[index];
    if (/\s/.test(char)) {
      result += ' ';
      index += 1;
      continue;
    }
    if (normalized.startsWith('tch', index)) {
      result += 'っ';
      index += 1;
      continue;
    }
    if (
      index + 1 < normalized.length &&
      char === normalized[index + 1] &&
      /[bcdfghjklmnpqrstvwxyz]/.test(char) &&
      char !== 'n'
    ) {
      result += 'っ';
      index += 1;
      continue;
    }
    const token = TOKENS_BY_LENGTH.find((candidate) => normalized.startsWith(candidate, index));
    if (token) {
      result += KANA_TOKENS[token];
      index += token.length;
      continue;
    }
    index += 1;
  }

  return result;
}

export function romajiToKana(romaji: string): string {
  return romaji
    .split('/')
    .map((part) => romajiPhraseToKana(part.trim()))
    .join('／');
}

function getKanaReading(word: WordSeed): string {
  if (/^[\u3040-\u309f\u30a0-\u30ffー・\s]+$/.test(word.japanese)) return word.japanese;
  return romajiToKana(word.romaji).replace(/\s/g, '');
}

const PART_OF_SPEECH_OVERRIDES: Record<string, PartOfSpeech> = {
  'w-genki': 'na-adjective',
  'w-daisuki': 'na-adjective',
  'w-benri': 'na-adjective',
  'w-fuben': 'na-adjective',
  'w-heta': 'na-adjective',
  'w-jouzu': 'na-adjective',
  'w-kirei': 'na-adjective',
  'w-shizuka': 'na-adjective',
  'w-taisetsu': 'na-adjective',
  'w-yuumei': 'na-adjective',
  'w-hima': 'na-adjective',
  'w-hontou-ni': 'adverb',
  'w-tabun': 'adverb',
  'w-mada': 'adverb',
  'w-mou': 'adverb',
  'w-zenzen': 'adverb',
  'w-totemo': 'adverb',
  'w-amari': 'adverb',
  'w-yoku': 'adverb',
  'w-sukoshi': 'adverb',
  'w-takusan': 'adverb',
  'w-chotto': 'adverb',
  'w-hanbun': 'noun',
  'w-zenbu': 'noun',
  'w-ikura': 'expression',
  'w-ato-de': 'expression',
  'w-saki-ni': 'expression',
  'w-issho-ni': 'expression',
  'w-zenbu-de': 'expression',
  'w-mou-ichido': 'expression',
};

export const PART_OF_SPEECH_LABELS: Record<PartOfSpeech, string> = {
  noun: '명사',
  verb: '동사',
  'i-adjective': 'い형용사',
  'na-adjective': 'な형용사',
  adverb: '부사',
  expression: '표현',
  numeral: '수·수량 표현',
};

function getPartOfSpeech(word: WordSeed): PartOfSpeech {
  const override = PART_OF_SPEECH_OVERRIDES[word.id];
  if (override) return override;
  if (word.category === '동사') return 'verb';
  if (word.category === '형용사') return 'i-adjective';
  if (word.category === '인사·표현') return 'expression';
  if (word.category === '숫자·수량') return 'numeral';
  return 'noun';
}

// 기존 AI 번역·역번역 검토를 마친 88개 예문
const AI_DRAFT_EXAMPLES: Record<string, WordExample[]> = {
  'w-ohayou-gozaimasu': [{ japanese: 'おはようございます。今日はいい天気ですね。', korean: '좋은 아침이에요. 오늘은 날씨가 좋네요.' }],
  'w-konnichiwa': [{ japanese: 'こんにちは、ミニさん。', korean: '안녕하세요, 미니 씨.' }],
  'w-konbanwa': [{ japanese: 'こんばんは。ゆっくり休んでください。', korean: '좋은 저녁이에요. 푹 쉬세요.' }],
  'w-oyasuminasai': [{ japanese: 'おやすみなさい。また明日。', korean: '안녕히 주무세요. 내일 봐요.' }],
  'w-arigatou': [{ japanese: 'ありがとう、助かりました。', korean: '고마워, 도움이 됐어.' }],
  'w-arigatou-gozaimasu': [{ japanese: 'これからもありがとうございます。', korean: '앞으로도 감사합니다.' }],
  'w-sumimasen': [{ japanese: 'すみません、トイレはどこですか。', korean: '실례합니다, 화장실은 어디인가요?' }],
  'w-gomen-nasai': [{ japanese: 'ごめんなさい。遅れました。', korean: '미안해요. 늦었어요.' }],
  'w-hai': [{ japanese: 'はい、そうです。', korean: '네, 그렇습니다.' }],
  'w-iie': [{ japanese: 'いいえ、違います。', korean: '아니요, 다릅니다.' }],
  'w-onegaishimasu': [{ japanese: 'コーヒーをお願いします。', korean: '커피를 부탁합니다.' }],
  'w-itadakimasu': [{ japanese: 'いただきます。おいしく食べます。', korean: '잘 먹겠습니다. 맛있게 먹을게요.' }],
  'w-gochisousama-deshita': [{ japanese: 'ごちそうさまでした。おいしかったです。', korean: '잘 먹었습니다. 맛있었어요.' }],
  'w-hajimemashite': [{ japanese: 'はじめまして。田中です。', korean: '처음 뵙겠습니다. 다나카입니다.' }],
  'w-yoroshiku-onegaishimasu': [{ japanese: 'これからもよろしくお願いします。', korean: '앞으로도 잘 부탁드립니다.' }],
  'w-ganbatte': [{ japanese: '試験、がんばってください。', korean: '시험 잘 보세요. 힘내세요.' }],
  'w-dou-itashimashite': [{ japanese: 'ありがとう。どういたしまして。', korean: '고마워. 천만에요.' }],
  'w-ittekimasu': [{ japanese: 'いってきます。気をつけて。', korean: '다녀올게요. 조심하세요.' }],
  'w-tadaima': [{ japanese: 'ただいま。今日は疲れた。', korean: '다녀왔습니다. 오늘은 피곤했어.' }],
  'w-okaerinasai': [{ japanese: 'おかえりなさい。遅かったね。', korean: '어서 들어오세요. 늦었네.' }],
  'w-ramen': [{ japanese: 'ラーメンを食べます。', korean: '라면을 먹습니다.' }],
  'w-sushi': [{ japanese: '寿司が好きです。', korean: '초밥을 좋아합니다.' }],
  'w-omizu': [{ japanese: 'お水をください。', korean: '물을 주세요.' }],
  'w-gohan': [{ japanese: 'ご飯を食べました。', korean: '밥을 먹었습니다.' }],
  'w-pan': [{ japanese: 'パンを買います。', korean: '빵을 삽니다.' }],
  'w-inu': [{ japanese: '犬と散歩します。', korean: '개와 산책합니다.' }],
  'w-neko': [{ japanese: '猫が好きです。', korean: '고양이를 좋아합니다.' }],
  'w-tomodachi': [{ japanese: '友達と会います。', korean: '친구를 만납니다.' }],
  'w-sensei': [{ japanese: '先生に質問します。', korean: '선생님께 질문합니다.' }],
  'w-gakusei': [{ japanese: '私は学生です。', korean: '저는 학생입니다.' }],
  'w-kazoku': [{ japanese: '家族と旅行します。', korean: '가족과 여행합니다.' }],
  'w-haha': [{ japanese: '母は先生です。', korean: '어머니는 선생님입니다.' }],
  'w-chichi': [{ japanese: '父は会社員です。', korean: '아버지는 회사원입니다.' }],
  'w-taberu': [{ japanese: 'りんごを食べるのが好きです。', korean: '사과 먹는 것을 좋아합니다.', conjugationHint: '食べる(사전형) → 食べます(ます형): 기본형과 공손체를 구분해 보세요.' }],
  'w-nomu': [{ japanese: '毎朝水を飲む。', korean: '매일 아침 물을 마신다.' }],
  'w-iku': [{ japanese: '学校に行く。', korean: '학교에 가다.', conjugationHint: '行く(사전형) → 行きます(ます형): 공손한 문장에서는 어미가 바뀝니다.' }],
  'w-kuru': [{ japanese: '友達が来る。', korean: '친구가 오다.' }],
  'w-miru': [{ japanese: '映画を見る。', korean: '영화를 보다.' }],
  'w-kiku': [{ japanese: '先生の話を聞く。', korean: '선생님 이야기를 듣다.' }],
  'w-hanasu': [{ japanese: '日本語を話す。', korean: '일본어를 말하다.' }],
  'w-yomu': [{ japanese: '本を読む。', korean: '책을 읽다.' }],
  'w-kaku': [{ japanese: '名前を書く。', korean: '이름을 쓰다.' }],
  'w-kau': [{ japanese: 'パンを買う。', korean: '빵을 사다.' }],
  'w-au': [{ japanese: '友達に会う。', korean: '친구를 만나다.' }],
  'w-wakaru': [{ japanese: '日本語がわかる。', korean: '일본어를 이해하다.' }],
  'w-aru': [{ japanese: '時間がある。', korean: '시간이 있다.' }],
  'w-iru': [{ japanese: '猫がいる。', korean: '고양이가 있다.' }],
  'w-suru': [{ japanese: '何をする？', korean: '뭐 해?' }],
  'w-dekiru': [{ japanese: '日本語ができる。', korean: '일본어를 할 수 있다.' }],
  'w-neru': [{ japanese: '早く寝る。', korean: '일찍 자다.' }],
  'w-okiru': [{ japanese: '朝早く起きる。', korean: '아침 일찍 일어나다.' }],
  'w-hataraku': [{ japanese: '会社で働く。', korean: '회사에서 일하다.' }],
  'w-yasumu': [{ japanese: '今日は休む。', korean: '오늘은 쉬다.' }],
  'w-asobu': [{ japanese: '友達と遊ぶ。', korean: '친구와 놀다.' }],
  'w-aruku': [{ japanese: '公園を歩く。', korean: '공원을 걷다.' }],
  'w-hashiru': [{ japanese: '公園で走る。', korean: '공원에서 달리다.' }],
  'w-utau': [{ japanese: '歌を歌う。', korean: '노래를 부르다.' }],
  'w-benkyou-suru': [{ japanese: '毎日日本語を勉強する。', korean: '매일 일본어를 공부하다.' }],
  'w-ookii': [{ japanese: '大きい家です。', korean: '큰 집입니다.' }],
  'w-chiisai': [{ japanese: '小さい猫です。', korean: '작은 고양이입니다.' }],
  'w-atarashii': [{ japanese: '新しい本です。', korean: '새 책입니다.' }],
  'w-takai': [{ japanese: 'この本は高いです。', korean: '이 책은 비쌉니다.', conjugationHint: '高い → 高かった(과거형) · 高くない(부정형): い형용사는 어미가 변해요.' }],
  'w-yasui': [{ japanese: 'このパンは安いです。', korean: '이 빵은 쌉니다.' }],
  'w-atsui': [{ japanese: '今日は暑いです。', korean: '오늘은 덥습니다.' }],
  'w-samui': [{ japanese: '今日は寒いです。', korean: '오늘은 춥습니다.' }],
  'w-oishii': [{ japanese: 'このラーメンはおいしいです。', korean: '이 라면은 맛있습니다.', conjugationHint: 'おいしい → おいしかった(과거형) · おいしくない(부정형): 어미 い의 변화를 확인하세요.' }],
  'w-mazui': [{ japanese: 'このスープはまずいです。', korean: '이 수프는 맛없습니다.' }],
  'w-muzukashii': [{ japanese: '日本語は難しいです。', korean: '일본어는 어렵습니다.' }],
  'w-ii-yoi': [{ japanese: '天気がいいです。', korean: '날씨가 좋습니다.', conjugationHint: 'いい → よかった(과거형) · よくない(부정형): 불규칙 변화를 따로 익혀요.' }],
  'w-warui': [{ japanese: '天気が悪いです。', korean: '날씨가 나쁩니다.' }],
  'w-tanoshii': [{ japanese: '旅行は楽しいです。', korean: '여행은 즐겁습니다.' }],
  'w-itai': [{ japanese: '頭が痛いです。', korean: '머리가 아픕니다.' }],
  'w-kyou': [{ japanese: '今日は学校に行きます。', korean: '오늘은 학교에 갑니다.' }],
  'w-ashita': [{ japanese: '明日会いましょう。', korean: '내일 만납시다.' }],
  'w-kinou': [{ japanese: '昨日映画を見ました。', korean: '어제 영화를 봤습니다.' }],
  'w-mainichi': [{ japanese: '毎日勉強します。', korean: '매일 공부합니다.' }],
  'w-jikan': [{ japanese: '時間があります。', korean: '시간이 있습니다.' }],
  'w-gakkou': [{ japanese: '学校に行きます。', korean: '학교에 갑니다.' }],
  'w-eki': [{ japanese: '駅で会いましょう。', korean: '역에서 만납시다.' }],
  'w-densha': [{ japanese: '電車に乗ります。', korean: '전철을 탑니다.' }],
  'w-kuukou': [{ japanese: '空港に行きます。', korean: '공항에 갑니다.' }],
  'w-byouin': [{ japanese: '病院に行きます。', korean: '병원에 갑니다.' }],
  'w-toire': [{ japanese: 'トイレはどこですか。', korean: '화장실은 어디인가요?' }],
  'w-ie': [{ japanese: '家に帰ります。', korean: '집에 돌아갑니다.' }],
  'w-hon': [{ japanese: '本を読みます。', korean: '책을 읽습니다.' }],
  'w-mado': [{ japanese: '窓を開けます。', korean: '창문을 엽니다.' }],
  'w-kasa': [{ japanese: '傘を持っています。', korean: '우산을 가지고 있습니다.' }],
  'w-okane': [{ japanese: 'お金がありません。', korean: '돈이 없습니다.' }],
};

export function enrichWords(seeds: WordSeed[]): Word[] {
  const enriched = seeds.map((seed): Word => {
    const reviewedExamples = AI_DRAFT_EXAMPLES[seed.id]?.map((example) => ({
      ...example,
      reviewStatus: 'ai_reviewed' as const,
    })) ?? [];
    const draftExamples = EXPANDED_AI_DRAFT_EXAMPLES[seed.id] ?? [];
    const examples = seed.examples ?? [...reviewedExamples, ...draftExamples];
    return {
      ...seed,
      kanaReading: seed.kanaReading ?? getKanaReading(seed),
      partOfSpeech: seed.partOfSpeech ?? getPartOfSpeech(seed),
      examples,
      relatedWordIds: seed.relatedWordIds ?? [],
      contentStatus: seed.contentStatus ?? (examples.length > 0 ? 'enriched' : 'basic'),
      audioUrl: seed.audioUrl,
      pitchAccent: seed.pitchAccent,
    };
  });

  return enriched.map((word) => {
    const categoryWords = enriched.filter((candidate) => candidate.category === word.category);
    const index = categoryWords.findIndex((candidate) => candidate.id === word.id);
    const relatedWordIds = categoryWords.length > 1
      ? Array.from({ length: Math.min(3, categoryWords.length - 1) }, (_, offset) =>
          categoryWords[(index + offset + 1) % categoryWords.length].id,
        )
      : [];
    return { ...word, relatedWordIds: word.relatedWordIds.length > 0 ? word.relatedWordIds : relatedWordIds };
  });
}
