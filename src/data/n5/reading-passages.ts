// N5 읽기 지문 3개와 이해 문제를 담은 AI 초안 데이터
import type { ReadingPassage } from '../../types/n5.ts';

export const READING_ONLY_PASSAGES: ReadingPassage[] = [
  {
    id: 'reading-daily', mode: 'reading', title: '미나의 하루',
    japanese: '私は毎朝七時に起きます。朝ご飯を食べてから、学校へ行きます。午後は図書館で日本語を勉強します。夜は友達と電話で話します。',
    korean: '저는 매일 아침 일곱 시에 일어납니다. 아침밥을 먹고 나서 학교에 갑니다. 오후에는 도서관에서 일본어를 공부합니다. 밤에는 친구와 전화로 이야기합니다.',
    questions: [
      { id: 'r-daily-1', prompt: '미나는 아침밥을 먹은 후에 어디에 갑니까?', options: ['학교', '도서관', '역'], answer: '학교', explanation: '둘째 문장에 아침밥을 먹고 나서 학교에 간다고 나와 있습니다.' },
      { id: 'r-daily-2', prompt: '미나는 오후에 무엇을 합니까?', options: ['도서관에서 일본어를 공부합니다', '영화를 봅니다', '쇼핑을 합니다'], answer: '도서관에서 일본어를 공부합니다', explanation: '셋째 문장에 오후의 공부 장소와 내용이 나와 있습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'reading-shopping', mode: 'reading', title: '새 가방',
    japanese: '日曜日に友達と店へ行きました。大きい袋と小さい袋がありました。大きい袋は二千円で、小さい袋は千円でした。私は小さい袋を買いました。',
    korean: '일요일에 친구와 가게에 갔습니다. 큰 가방과 작은 가방이 있었습니다. 큰 가방은 이천 엔이고 작은 가방은 천 엔이었습니다. 저는 작은 가방을 샀습니다.',
    questions: [
      { id: 'r-shop-1', prompt: '작은 가방의 가격은 얼마입니까?', options: ['천 엔', '이천 엔', '삼천 엔'], answer: '천 엔', explanation: '셋째 문장에 작은 가방은 천 엔이라고 나와 있습니다.' },
      { id: 'r-shop-2', prompt: '누구와 가게에 갔습니까?', options: ['친구', '선생님', '가족'], answer: '친구', explanation: '첫째 문장에 친구와 갔다고 나와 있습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'reading-station', mode: 'reading', title: '역에서',
    japanese: '駅で先生に会いました。先生は今から空港へ行くと言いました。私は電車で家へ帰ります。明日も学校で会いましょう。',
    korean: '역에서 선생님을 만났습니다. 선생님은 지금부터 공항에 간다고 말했습니다. 저는 전철로 집에 돌아갑니다. 내일도 학교에서 만납시다.',
    questions: [
      { id: 'r-station-1', prompt: '선생님은 어디에 갑니까?', options: ['공항', '학교', '도서관'], answer: '공항', explanation: '둘째 문장에 선생님은 공항에 간다고 나와 있습니다.' },
      { id: 'r-station-2', prompt: '저는 무엇을 타고 집에 돌아갑니까?', options: ['전철', '버스', '자전거'], answer: '전철', explanation: '셋째 문장에 전철로 집에 돌아간다고 나와 있습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
];
