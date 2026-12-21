// N5 핵심 표현 10항목의 설명·예문·문제를 담은 AI 초안 데이터
import type { GrammarLesson } from '../../types/n5.ts';

export const GRAMMAR_EXPRESSIONS: GrammarLesson[] = [
  {
    id: 'expr-te-imasu', title: '진행과 상태를 나타내는 〜ています', pattern: '동사 て형 + います', meaning: '~하고 있습니다, ~한 상태입니다',
    explanation: '지금 진행 중인 동작이나 계속되는 상태를 나타냅니다.',
    examples: [
      { japanese: '今本を読んでいます。', reading: 'いまほんをよんでいます。', korean: '지금 책을 읽고 있습니다.', reviewStatus: 'ai_draft' },
      { japanese: '雨が降っています。', reading: 'あめがふっています。', korean: '비가 내리고 있습니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-teiru-1', prompt: '今本を（　）。', options: ['読んでいます', '読みます', '読みました'], answer: '読んでいます', explanation: '지금 진행 중인 동작이므로 て형+います를 사용합니다.' },
      { id: 'g-teiru-2', prompt: '雨が（　）。', options: ['降っています', '降ります', '降りました'], answer: '降っています', explanation: '계속 내리는 상태이므로 降っています가 자연스럽습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-te-kudasai', title: '부탁하는 〜てください', pattern: '동사 て형 + ください', meaning: '~해 주세요',
    explanation: '상대에게 정중하게 동작을 요청할 때 사용합니다.',
    examples: [
      { japanese: 'ここに名前を書いてください。', reading: 'ここになまえをかいてください。', korean: '여기에 이름을 써 주세요.', reviewStatus: 'ai_draft' },
      { japanese: 'ゆっくり話してください。', reading: 'ゆっくりはなしてください。', korean: '천천히 말해 주세요.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-kudasai-1', prompt: 'ここに名前を（　）。', options: ['書いてください', '書きます', '書きました'], answer: '書いてください', explanation: '요청하는 표현은 て형+ください입니다.' },
      { id: 'g-kudasai-2', prompt: 'ゆっくり（　）。', options: ['話してください', '話します', '話しました'], answer: '話してください', explanation: '천천히 말해 달라는 부탁이므로 같은 형태를 사용합니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-masen-ka', title: '권유하는 〜ませんか', pattern: '동사 ます형 부정 + か', meaning: '~하지 않겠어요?',
    explanation: '상대에게 함께 하거나 어떤 일을 하자고 부드럽게 권유할 때 사용합니다.',
    examples: [
      { japanese: '一緒に昼ご飯を食べませんか。', reading: 'いっしょにひるごはんをたべませんか。', korean: '같이 점심을 먹지 않겠어요?', reviewStatus: 'ai_draft' },
      { japanese: '映画を見ませんか。', reading: 'えいがをみませんか。', korean: '영화를 보지 않겠어요?', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-masenka-1', prompt: '一緒に昼ご飯を（　）。', options: ['食べませんか', '食べます', '食べました'], answer: '食べませんか', explanation: '함께 식사하자고 권유하는 표현입니다.' },
      { id: 'g-masenka-2', prompt: '映画を（　）。', options: ['見ませんか', '見ます', '見ました'], answer: '見ませんか', explanation: '영화를 보자고 권유할 때 사용합니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-mashou', title: '함께 하자고 하는 〜ましょう', pattern: '동사 ます형 어간 + ましょう', meaning: '~합시다',
    explanation: '자신과 상대가 함께 어떤 일을 하자고 제안할 때 사용합니다.',
    examples: [
      { japanese: '明日駅で会いましょう。', reading: 'あしたえきであいましょう。', korean: '내일 역에서 만납시다.', reviewStatus: 'ai_draft' },
      { japanese: '一緒に帰りましょう。', reading: 'いっしょにかえりましょう。', korean: '같이 돌아갑시다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-mashou-1', prompt: '明日駅で（　）。', options: ['会いましょう', '会います', '会いました'], answer: '会いましょう', explanation: '함께 만나자고 제안하므로 ましょう를 사용합니다.' },
      { id: 'g-mashou-2', prompt: '一緒に（　）。', options: ['帰りましょう', '帰ります', '帰りました'], answer: '帰りましょう', explanation: '같이 돌아가자는 제안입니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-ga-dekiru', title: '가능을 나타내는 〜ができます', pattern: '명사 + ができます', meaning: '~을/를 할 수 있습니다',
    explanation: '어떤 일이나 언어를 할 수 있는 능력을 나타냅니다.',
    examples: [
      { japanese: '私はひらがなができます。', reading: 'わたしはひらがなができます。', korean: '저는 히라가나를 할 수 있습니다.', reviewStatus: 'ai_draft' },
      { japanese: '日本語ができます。', reading: 'にほんごができます。', korean: '일본어를 할 수 있습니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-dekiru-1', prompt: '私はひらがなが（　）。', options: ['できます', '食べます', '行きます'], answer: 'できます', explanation: '할 수 있다는 능력은 ができます로 나타냅니다.' },
      { id: 'g-dekiru-2', prompt: '日本語が（　）。', options: ['できます', '飲みます', '読みました'], answer: 'できます', explanation: '일본어를 구사할 수 있다는 뜻입니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-tai', title: '희망을 나타내는 〜たいです', pattern: '동사 ます형 어간 + たいです', meaning: '~하고 싶습니다',
    explanation: '자신이 하고 싶은 동작을 나타낼 때 사용합니다. 대상에는 주로 を를 씁니다.',
    examples: [
      { japanese: '私は寿司を食べたいです。', reading: 'わたしはすしをたべたいです。', korean: '저는 초밥을 먹고 싶습니다.', reviewStatus: 'ai_draft' },
      { japanese: '日本へ行きたいです。', reading: 'にほんへいきたいです。', korean: '일본에 가고 싶습니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-tai-1', prompt: '私は寿司を（　）。', options: ['食べたいです', '食べます', '食べました'], answer: '食べたいです', explanation: '먹고 싶다는 희망은 ます형 어간+たいです입니다.' },
      { id: 'g-tai-2', prompt: '日本へ（　）。', options: ['行きたいです', '行きます', '行きました'], answer: '行きたいです', explanation: '가고 싶다는 뜻이므로 같은 형태를 사용합니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-nakereba', title: '의무를 나타내는 〜なければなりません', pattern: '동사 ない형 + なければなりません', meaning: '~해야 합니다',
    explanation: '해야만 하는 의무나 필요한 일을 나타냅니다.',
    examples: [
      { japanese: '毎日練習をしなければなりません。', reading: 'まいにちれんしゅうをしなければなりません。', korean: '매일 연습을 해야 합니다.', reviewStatus: 'ai_draft' },
      { japanese: '宿題をしなければなりません。', reading: 'しゅくだいをしなければなりません。', korean: '숙제를 해야 합니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-nakereba-1', prompt: '毎日練習を（　）。', options: ['しなければなりません', 'します', 'しました'], answer: 'しなければなりません', explanation: '해야 한다는 의무를 나타내는 표현입니다.' },
      { id: 'g-nakereba-2', prompt: '宿題を（　）。', options: ['しなければなりません', 'します', 'しました'], answer: 'しなければなりません', explanation: '숙제를 해야 한다는 뜻입니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-te-mo-ii', title: '허가를 나타내는 〜てもいいです', pattern: '동사 て형 + もいいです', meaning: '~해도 됩니다',
    explanation: '어떤 행동이 허용된다는 뜻을 나타냅니다.',
    examples: [
      { japanese: 'ここで写真を撮ってもいいです。', reading: 'ここでしゃしんをとってもいいです。', korean: '여기에서 사진을 찍어도 됩니다.', reviewStatus: 'ai_draft' },
      { japanese: '先に帰ってもいいです。', reading: 'さきにかえってもいいです。', korean: '먼저 돌아가도 됩니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-temoii-1', prompt: 'ここで写真を（　）。', options: ['撮ってもいいです', '撮ります', '撮りました'], answer: '撮ってもいいです', explanation: '촬영이 허용된다는 뜻입니다.' },
      { id: 'g-temoii-2', prompt: '先に（　）。', options: ['帰ってもいいです', '帰ります', '帰りました'], answer: '帰ってもいいです', explanation: '먼저 가도 된다는 허가입니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-te-wa-ikenai', title: '금지를 나타내는 〜てはいけません', pattern: '동사 て형 + はいけません', meaning: '~하면 안 됩니다',
    explanation: '해서는 안 되는 행동을 강하게 금지할 때 사용합니다.',
    examples: [
      { japanese: 'ここでタバコを吸ってはいけません。', reading: 'ここでたばこをすってはいけません。', korean: '여기에서 담배를 피우면 안 됩니다.', reviewStatus: 'ai_draft' },
      { japanese: '授業中に話してはいけません。', reading: 'じゅぎょうちゅうにはなしてはいけません。', korean: '수업 중에 이야기하면 안 됩니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-tewa-1', prompt: 'ここでタバコを（　）。', options: ['吸ってはいけません', '吸います', '吸いました'], answer: '吸ってはいけません', explanation: '흡연을 금지하는 표현입니다.' },
      { id: 'g-tewa-2', prompt: '授業中に（　）。', options: ['話してはいけません', '話します', '話しました'], answer: '話してはいけません', explanation: '수업 중 발화를 금지합니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'expr-deshou', title: '추측을 나타내는 〜でしょう', pattern: '동사·형용사 기본형 + でしょう', meaning: '~일 것입니다',
    explanation: '화자가 추측하는 내용일 때 사용합니다.',
    examples: [
      { japanese: '明日は雨が降るでしょう。', reading: 'あしたはあめがふるでしょう。', korean: '내일은 비가 올 것입니다.', reviewStatus: 'ai_draft' },
      { japanese: 'この問題は難しいでしょう。', reading: 'このもんだいはむずかしいでしょう。', korean: '이 문제는 어려울 것입니다.', reviewStatus: 'ai_draft' },
    ],
    questions: [
      { id: 'g-deshou-1', prompt: '明日は雨が（　）。', options: ['降るでしょう', '降ります', '降りました'], answer: '降るでしょう', explanation: '내일 날씨를 추측하는 표현입니다.' },
      { id: 'g-deshou-2', prompt: 'この問題は難しい（　）。', options: ['でしょう', 'ます', 'ました'], answer: 'でしょう', explanation: '어려울 것이라고 추측하므로 でしょう가 옵니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
];
