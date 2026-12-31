// 회화 학습 데이터 — 앱 어휘로 새로 쓴 짧은 대화와 이해 문제
export interface ConversationLine {
  speaker: 'A' | 'B';
  japanese: string;
  korean: string;
}

export interface ConversationQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface Conversation {
  id: string;
  title: string;
  situation: string;
  lines: ConversationLine[];
  questions: ConversationQuestion[];
}

export const CONVERSATIONS: Conversation[] = [
  {
    id: 'conversation-greeting',
    title: '처음 만났을 때',
    situation: '수업 첫날, 두 사람이 인사를 나눕니다.',
    lines: [
      { speaker: 'A', japanese: 'はじめまして。キムです。', korean: '처음 뵙겠습니다. 김입니다.' },
      { speaker: 'B', japanese: 'はじめまして。田中です。よろしくお願いします。', korean: '처음 뵙겠습니다. 다나카입니다. 잘 부탁드립니다.' },
      { speaker: 'A', japanese: 'こちらこそ、よろしくお願いします。', korean: '저야말로 잘 부탁드립니다.' },
    ],
    questions: [
      {
        id: 'conversation-greeting-1',
        prompt: '두 사람은 오늘 처음 만났을까요?',
        options: ['네, 처음 만났습니다', '아니요, 오래된 친구입니다', '아니요, 가족입니다', '알 수 없습니다'],
        answer: '네, 처음 만났습니다',
        explanation: '「はじめまして」는 처음 만났을 때 쓰는 인사입니다.',
      },
    ],
  },
  {
    id: 'conversation-self-intro',
    title: '자기소개',
    situation: '서로 직업과 국적을 물어봅니다.',
    lines: [
      { speaker: 'A', japanese: '私は大学生です。あなたは？', korean: '저는 대학생입니다. 당신은요?' },
      { speaker: 'B', japanese: '私は会社員です。', korean: '저는 회사원입니다.' },
      { speaker: 'A', japanese: 'お仕事は何ですか。', korean: '직업은 무엇입니까?' },
      { speaker: 'B', japanese: 'エンジニアです。', korean: '엔지니어입니다.' },
    ],
    questions: [
      {
        id: 'conversation-self-intro-1',
        prompt: 'B의 직업은 무엇입니까?',
        options: ['회사원', '대학생', '선생님', '의사'],
        answer: '회사원',
        explanation: 'B는 「私は会社員です」라고 말했습니다.',
      },
    ],
  },
  {
    id: 'conversation-shop',
    title: '가게에서',
    situation: '가방 가격을 묻고 물건을 삽니다.',
    lines: [
      { speaker: 'A', japanese: 'すみません、このかばんはいくらですか。', korean: '저기요, 이 가방은 얼마입니까?' },
      { speaker: 'B', japanese: '三千円です。', korean: '3,000엔입니다.' },
      { speaker: 'A', japanese: 'じゃあ、これをください。', korean: '그럼 이것을 주세요.' },
    ],
    questions: [
      {
        id: 'conversation-shop-1',
        prompt: '가방 값은 얼마입니까?',
        options: ['3,000엔', '300엔', '30,000엔', '3엔'],
        answer: '3,000엔',
        explanation: '「三千円」은 3,000엔입니다.',
      },
    ],
  },
  {
    id: 'conversation-restaurant',
    title: '식당에서',
    situation: '무엇을 먹을지 정하고 주문합니다.',
    lines: [
      { speaker: 'A', japanese: '何を食べますか。', korean: '무엇을 먹습니까?' },
      { speaker: 'B', japanese: 'ラーメンを食べます。お水もお願いします。', korean: '라면을 먹습니다. 물도 부탁합니다.' },
      { speaker: 'A', japanese: 'はい、どうぞ。', korean: '네, 여기 있습니다.' },
    ],
    questions: [
      {
        id: 'conversation-restaurant-1',
        prompt: 'B가 주문한 음식은 무엇입니까?',
        options: ['라면', '초밥', '우동', '카레라이스'],
        answer: '라면',
        explanation: 'B는 「ラーメンを食べます」라고 말했습니다.',
      },
    ],
  },
  {
    id: 'conversation-directions',
    title: '길 묻기',
    situation: '역이 어디인지 물어봅니다.',
    lines: [
      { speaker: 'A', japanese: 'すみません、駅はどこですか。', korean: '실례합니다, 역은 어디입니까?' },
      { speaker: 'B', japanese: 'あそこです。銀行の前です。', korean: '저기입니다. 은행 앞입니다.' },
      { speaker: 'A', japanese: 'ありがとうございます。', korean: '감사합니다.' },
    ],
    questions: [
      {
        id: 'conversation-directions-1',
        prompt: '역은 어디에 있습니까?',
        options: ['은행 앞', '학교 뒤', '공원 안', '병원 옆'],
        answer: '은행 앞',
        explanation: '「銀行の前です」라고 했으므로 은행 앞입니다.',
      },
    ],
  },
  {
    id: 'conversation-family',
    title: '가족 소개',
    situation: '가족 수와 어머니에 대해 이야기합니다.',
    lines: [
      { speaker: 'A', japanese: 'ご家族は何人ですか。', korean: '가족은 몇 명입니까?' },
      { speaker: 'B', japanese: '四人です。母と父と妹と私です。', korean: '네 명입니다. 어머니와 아버지와 여동생과 저입니다.' },
      { speaker: 'A', japanese: 'お母さんはどんな方ですか。', korean: '어머니는 어떤 분입니까?' },
      { speaker: 'B', japanese: 'とても親切な人です。', korean: '아주 친절한 분입니다.' },
    ],
    questions: [
      {
        id: 'conversation-family-1',
        prompt: 'B의 가족은 몇 명입니까?',
        options: ['네 명', '세 명', '다섯 명', '두 명'],
        answer: '네 명',
        explanation: '「四人です」라고 했으므로 네 명입니다.',
      },
    ],
  },
];

export function getConversation(id: string): Conversation | undefined {
  return CONVERSATIONS.find((conversation) => conversation.id === id);
}
