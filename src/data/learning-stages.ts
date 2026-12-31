import type { Category, PartOfSpeech } from '../types/index.ts';

export interface StageSource {
  category: Category;
  partsOfSpeech?: PartOfSpeech[];
}

export interface LearningStage {
  id: string;
  order: number;
  title: string;
  focus: string[];
  sources: StageSource[];
}

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'stage-01',
    order: 1,
    title: '인사와 첫 만남',
    focus: ['기본 인사말', '정중한 인사', '감사와 사과 표현'],
    sources: [{ category: '인사·표현' }],
  },
  {
    id: 'stage-02',
    order: 2,
    title: '숫자와 시간',
    focus: ['1~99 읽기', '시·분과 요일', '하루의 시간 표현'],
    sources: [{ category: '숫자·수량' }, { category: '날짜·시간' }],
  },
  {
    id: 'stage-03',
    order: 3,
    title: '사물과 생활 명사',
    focus: ['집과 방', '생활 도구', '옷과 소지품'],
    sources: [{ category: '일상·사물' }],
  },
  {
    id: 'stage-04',
    order: 4,
    title: '사람과 장소 명사',
    focus: ['사람과 직업', '가리키는 말', '장소와 이동 수단'],
    sources: [
      { category: '기타', partsOfSpeech: ['noun'] },
      { category: '장소·여행', partsOfSpeech: ['noun'] },
    ],
  },
  {
    id: 'stage-05',
    order: 5,
    title: 'い형용사',
    focus: ['크기와 모양', '맛과 느낌', '날씨와 감정'],
    sources: [{ category: '형용사', partsOfSpeech: ['i-adjective'] }],
  },
  {
    id: 'stage-06',
    order: 6,
    title: 'な형용사',
    focus: ['상태와 성질', '좋아함과 서투름'],
    sources: [{ category: '형용사', partsOfSpeech: ['na-adjective'] }],
  },
  {
    id: 'stage-07',
    order: 7,
    title: '동사',
    focus: ['기본 동작', '이동과 생활', '감정과 상태'],
    sources: [{ category: '동사' }],
  },
  {
    id: 'stage-08',
    order: 8,
    title: '음식과 음료',
    focus: ['먹고 마시는 것', '요리와 재료'],
    sources: [{ category: '음식' }],
  },
  {
    id: 'stage-09',
    order: 9,
    title: '가족과 동물',
    focus: ['가족 명칭', '사람 수와 나이', '동물 이름'],
    sources: [{ category: '가족' }, { category: '동물' }],
  },
  {
    id: 'stage-10',
    order: 10,
    title: '부사와 남은 표현',
    focus: ['빈도와 정도', '때를 나타내는 말'],
    sources: [{ category: '기타', partsOfSpeech: ['adverb', 'expression', 'numeral'] }],
  },
];
