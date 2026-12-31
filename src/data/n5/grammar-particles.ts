// N5 핵심 조사 10항목의 설명·예문·문제를 담은 AI 초안 데이터
import type { GrammarLesson } from '../../types/n5.ts';

export const GRAMMAR_PARTICLES: GrammarLesson[] = [
  {
    id: 'particle-wa', title: '주제 나타나는 は', pattern: '〜は〜です', meaning: '~는 ~입니다',
    explanation: '문장에서 이야기할 주제를 나타낼 때 사용합니다. 한국어의 ‘은/는’과 비슷합니다.',
    examples: [
      { japanese: '私は学生です。', reading: 'わたしはがくせいです。', korean: '저는 학생입니다.', reviewStatus: 'ai_draft' },
      { japanese: 'これは本です。', reading: 'これはほんです。', korean: '이것은 책입니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-wa-1', prompt: 'わたし（　）がくせいです。', options: ['は', 'を', 'に'], answer: 'は', explanation: '자신을 주제로 소개하므로 は를 사용합니다.' },
      { id: 'g-wa-2', prompt: 'これ（　）ほんです。', options: ['は', 'も', 'を'], answer: 'は', explanation: '‘이것은’처럼 주제를 나타낼 때는 は가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-mo', title: '~도 나타나는 も', pattern: '〜も', meaning: '~도',
    explanation: '앞에서 언급한 내용과 같은 대상이나 상황을 추가할 때 사용합니다.',
    examples: [
      { japanese: '私も学生です。', reading: 'わたしもがくせいです。', korean: '저도 학생입니다.', reviewStatus: 'ai_draft' },
      { japanese: 'これも本です。', reading: 'これもほんです。', korean: '이것도 책입니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-mo-1', prompt: 'わたし（　）がくせいです。', options: ['も', 'は', 'を'], answer: 'も', explanation: '‘저도’라는 뜻이므로 も를 사용합니다.' },
      { id: 'g-mo-2', prompt: 'これ（　）ほんです。', options: ['は', 'も', 'を'], answer: 'も', explanation: '‘이것도’라는 추가의 뜻은 も가 나타냅니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-no', title: '소속과 성질을 나타내는 の', pattern: '〜の〜', meaning: '~의, ~한',
    explanation: '소유나 소속, 사물을 설명하는 말을 연결할 때 사용합니다.',
    examples: [
      { japanese: '私の本です。', reading: 'わたしのほんです。', korean: '제 책입니다.', reviewStatus: 'ai_draft' },
      { japanese: '学校の先生です。', reading: 'がっこうのせんせいです。', korean: '학교 선생님입니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-no-1', prompt: 'わたし（　）ほんです。', options: ['の', 'を', 'に'], answer: 'の', explanation: '소유를 나타낼 때는 の를 사용합니다.' },
      { id: 'g-no-2', prompt: 'がっこう（　）せんせいです。', options: ['の', 'で', 'を'], answer: 'の', explanation: '학교에 소속된 선생님이라는 뜻이므로 の가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-wo', title: '동작의 대상을 나타내는 を', pattern: '〜を〜', meaning: '~을/를',
    explanation: '먹다, 읽다, 사다 같은 동작이 향하는 대상을 나타냅니다.',
    examples: [
      { japanese: '本を読みます。', reading: 'ほんをよみます。', korean: '책을 읽습니다.', reviewStatus: 'ai_draft' },
      { japanese: '水を飲みます。', reading: 'みずをのみます。', korean: '물을 마십니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-wo-1', prompt: 'ほん（　）よみます。', options: ['を', 'に', 'で'], answer: 'を', explanation: '읽는 대상인 책을 나타내므로 を를 사용합니다.' },
      { id: 'g-wo-2', prompt: 'みず（　）のみます。', options: ['を', 'へ', 'に'], answer: 'を', explanation: '마시는 대상인 물을 나타내므로 を가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-ni', title: '도착점과 시간을 나타내는 に', pattern: '〜に', meaning: '~에, ~시에',
    explanation: '가다·오다의 도착점이나 구체적인 시각을 나타낼 때 사용합니다.',
    examples: [
      { japanese: '学校に行きます。', reading: 'がっこうにいきます。', korean: '학교에 갑니다.', reviewStatus: 'ai_draft' },
      { japanese: '七時に起きます。', reading: 'しちじにおきます。', korean: '일곱 시에 일어납니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-ni-1', prompt: 'がっこう（　）いきます。', options: ['に', 'で', 'を'], answer: 'に', explanation: '가는 도착점에는 に를 사용합니다.' },
      { id: 'g-ni-2', prompt: '七時（　）おきます。', options: ['に', 'で', 'を'], answer: 'に', explanation: '구체적인 시각 앞에는 に가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-de', title: '동작 장소와 수단을 나타내는 で', pattern: '〜で', meaning: '~에서, ~로',
    explanation: '동작이 일어나는 장소나 교통수단·도구를 나타냅니다.',
    examples: [
      { japanese: '図書館で勉強します。', reading: 'としょかんでべんきょうします。', korean: '도서관에서 공부합니다.', reviewStatus: 'ai_draft' },
      { japanese: '電車で行きます。', reading: 'でんしゃでいきます。', korean: '전철로 갑니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-de-1', prompt: 'としょかん（　）べんきょうします。', options: ['で', 'に', 'を'], answer: 'で', explanation: '공부하는 장소를 나타낼 때는 で를 사용합니다.' },
      { id: 'g-de-2', prompt: 'でんしゃ（　）いきます。', options: ['で', 'を', 'が'], answer: 'で', explanation: '교통수단을 나타낼 때는 で가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-e', title: '방향을 나타내는 へ', pattern: '〜へ', meaning: '~향하여, ~쪽으로',
    explanation: '이동하는 방향을 강조합니다. 발음은 ‘헤’가 아니라 ‘에’에 가깝게 합니다.',
    examples: [
      { japanese: '駅へ行きます。', reading: 'えきへいきます。', korean: '역으로 갑니다.', reviewStatus: 'ai_draft' },
      { japanese: '学校へ帰ります。', reading: 'がっこうへかえります。', korean: '학교로 돌아갑니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-e-1', prompt: 'えき（　）いきます。', options: ['へ', 'を', 'が'], answer: 'へ', explanation: '역 쪽으로 향하는 방향이므로 へ를 사용합니다.' },
      { id: 'g-e-2', prompt: 'がっこう（　）かえります。', options: ['へ', 'を', 'も'], answer: 'へ', explanation: '돌아가는 방향을 나타내므로 へ가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-to', title: '함께하거나 나열하는 と', pattern: '〜と', meaning: '~와/과, ~하고',
    explanation: '함께하는 사람이나 나열하는 대상을 연결할 때 사용합니다.',
    examples: [
      { japanese: '友達と映画を見ます。', reading: 'ともだちとえいがをみます。', korean: '친구와 영화를 봅니다.', reviewStatus: 'ai_draft' },
      { japanese: '猫と犬がいます。', reading: 'ねこといぬがいます。', korean: '고양이와 개가 있습니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-to-1', prompt: 'ともだち（　）えいがをみます。', options: ['と', 'で', 'に'], answer: 'と', explanation: '함께 영화를 보는 사람을 나타낼 때는 と를 사용합니다.' },
      { id: 'g-to-2', prompt: 'ねこ（　）いぬがいます。', options: ['と', 'を', 'へ'], answer: 'と', explanation: '고양이와 개를 나열하므로 と가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-ga', title: '주어와 존재를 나타내는 が', pattern: '〜が', meaning: '~가/이',
    explanation: '동작의 주체나 있는 대상을 나타낼 때 사용합니다.',
    examples: [
      { japanese: '猫がいます。', reading: 'ねこがいます。', korean: '고양이가 있습니다.', reviewStatus: 'ai_draft' },
      { japanese: '雨が降っています。', reading: 'あめがふっています。', korean: '비가 내리고 있습니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-ga-1', prompt: 'ねこ（　）います。', options: ['が', 'を', 'で'], answer: 'が', explanation: '존재하는 대상 앞에는 が를 사용합니다.' },
      { id: 'g-ga-2', prompt: 'あめ（　）ふっています。', options: ['が', 'を', 'に'], answer: 'が', explanation: '내리는 주체인 비를 나타내므로 が가 옵니다.' },
      { id: 'g-ga-3', prompt: 'すしは高い（　）おいしいです。', options: ['が', 'を', 'に', 'で'], answer: 'が', explanation: '앞뒤가 반대되는 내용을 이을 때 が를 씁니다. 「비싸지만 맛있습니다」의 역접입니다.' },
      { id: 'g-ga-4', prompt: '「今日は天気がいいです」の が はどんな働きですか。', options: ['주어를 나타낸다', '역접을 나타낸다', '목적어를 나타낸다', '장소를 나타낸다'], answer: '주어를 나타낸다', explanation: '「날씨가」처럼 서술의 주체를 가리킬 때는 주격 が입니다. 같은 が라도 문장에 따라 역접이 됩니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'particle-kara-made', title: '시작과 끝을 나타내는 から・まで', pattern: '〜から〜まで', meaning: '~부터 ~까지',
    explanation: '시간이나 장소의 시작점은 から, 끝점은 まで로 나타냅니다.',
    examples: [
      { japanese: '九時から五時まで働きます。', reading: 'くじからごじまでとはたらきます。', korean: '아홉 시부터 다섯 시까지 일합니다.', reviewStatus: 'ai_draft' },
      { japanese: '東京から大阪まで行きます。', reading: 'とうきょうからおおさかまでいきます。', korean: '도쿄에서 오사카까지 갑니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-kara-1', prompt: '九時（　）五時（　）はたらきます。', options: ['から・まで', 'まで・から', 'に・で'], answer: 'から・まで', explanation: '시작 시각에는 から, 끝 시각에는 まで를 사용합니다.' },
      { id: 'g-kara-2', prompt: 'とうきょう（　）おおさか（　）いきます。', options: ['から・まで', 'まで・から', 'で・に'], answer: 'から・まで', explanation: '출발점과 도착점의 범위는 から・まで로 나타냅니다.' },
      { id: 'g-kara-3', prompt: 'この店は有名（　）、人が多いです。', options: ['だから', 'から', 'まで', 'ので'], answer: 'だから', explanation: 'な형용사 뒤에서 이유를 이을 때는 だから를 씁니다. 「유명하기 때문에」라는 뜻입니다.' },
      { id: 'g-kara-4', prompt: '「図書館は九時からです」の から の意味はどれですか。', options: ['〜부터 (시작)', '〜때문에 (이유)', '〜까지 (끝)', '〜에서 (장소)'], answer: '〜부터 (시작)', explanation: '시각 앞의 から는 시작점을 뜻합니다. 이유를 나타내는 から는 문장 끝에 결과가 이어집니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
];
