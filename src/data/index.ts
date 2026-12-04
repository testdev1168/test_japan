// N5 단어 데이터 — words.txt 기반 생성
import type { Category, Word } from '@/types';

export const QUIZ_STUDY_SIZE = 30;

export const CATEGORIES: Category[] = [
  '인사·표현',
  '숫자·수량',
  '날짜·시간',
  '가족',
  '동사',
  '형용사',
  '일상·사물',
  '음식',
  '동물',
  '장소·여행',
  '기타',
];

// 샘플 단어 데이터 (실제 words.txt 데이터의 일부)
export const ALL_WORDS: Word[] = [
  { id: 'w-ramen', japanese: 'ラーメン', reading: '라멘', meaning: '라면', romaji: 'ra-men', category: '음식', emoji: '🍜', memorized: false },
  { id: 'w-mizu', japanese: '水', reading: '미즈', meaning: '물', romaji: 'mizu', category: '음식', emoji: '💧', memorized: false },
  { id: 'w-gohan', japanese: 'ご飯', reading: '고항', meaning: '밥', romaji: 'gohan', category: '음식', emoji: '🍚', memorized: false },
  { id: 'w-sensei', japanese: '先生', reading: '센세이', meaning: '선생님', romaji: 'sensei', category: '인사·표현', emoji: '👨‍🏫', memorized: false },
  { id: 'w-neko', japanese: '猫', reading: '네코', meaning: '고양이', romaji: 'neko', category: '동물', emoji: '🐱', memorized: false },
  { id: 'w-inu', japanese: '犬', reading: '이누', meaning: '개', romaji: 'inu', category: '동물', emoji: '🐶', memorized: false },
  { id: 'w-taberu', japanese: '食べる', reading: '타베루', meaning: '먹다', romaji: 'taberu', category: '동사', emoji: '🍴', memorized: false },
  { id: 'w-iku', japanese: '行く', reading: '이쿠', meaning: '가다', romaji: 'iku', category: '동사', emoji: '🚶', memorized: false },
  { id: 'w-hanasu', japanese: '話す', reading: '하나스', meaning: '말하다', romaji: 'hanasu', category: '동사', emoji: '💬', memorized: false },
  { id: 'w-omoshiroi', japanese: '面白い', reading: '오모시로이', meaning: '재미있다', romaji: 'omoshiroi', category: '형용사', emoji: '😄', memorized: false },
  { id: 'w-ookii', japanese: '大きい', reading: '오오키이', meaning: '크다', romaji: 'ooki', category: '형용사', emoji: '📏', memorized: false },
  { id: 'w-kazoku', japanese: '家族', reading: '카조쿠', meaning: '가족', romaji: 'kazoku', category: '가족', emoji: '👨‍👩‍👧', memorized: false },
  { id: 'w-chichi', japanese: '父', reading: '치치', meaning: '아버지', romaji: 'chichi', category: '가족', emoji: '👨', memorized: false },
  { id: 'w-haha', japanese: '母', reading: '하하', meaning: '어머니', romaji: 'haha', category: '가족', emoji: '👩', memorized: false },
  { id: 'w-ichi', japanese: '一', reading: '이치', meaning: '하나', romaji: 'ichi', category: '숫자·수량', emoji: '1️⃣', memorized: false },
  { id: 'w-ni', japanese: '二', reading: '니', meaning: '둘', romaji: 'ni', category: '숫자·수량', emoji: '2️⃣', memorized: false },
  { id: 'w-gakko', japanese: '学校', reading: '갓코', meaning: '학교', romaji: 'gakkou', category: '장소·여행', emoji: '🏫', memorized: false },
  { id: 'w-eki', japanese: '駅', reading: '에키', meaning: '역', romaji: 'eki', category: '장소·여행', emoji: '🚉', memorized: false },
  { id: 'w-konichiwa', japanese: 'こんにちは', reading: '곤니치와', meaning: '안녕하세요', romaji: 'konnichiwa', category: '인사·표현', emoji: '👋', memorized: false },
  { id: 'w-arigatou', japanese: 'ありがとう', reading: '아리가토', meaning: '감사합니다', romaji: 'arigatou', category: '인사·표현', emoji: '🙏', memorized: false },
];

export function getWordById(id: string): Word | undefined {
  return ALL_WORDS.find((w) => w.id === id);
}

export function randomWords(count: number): Word[] {
  const shuffled = [...ALL_WORDS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function wordsByCategory(category: Category): Word[] {
  return ALL_WORDS.filter((w) => w.category === category);
}

export function categoryStats(): Array<{ total: number }> {
  return CATEGORIES.map((c) => ({ total: wordsByCategory(c).length }));
}
