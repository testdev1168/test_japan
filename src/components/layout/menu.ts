// 사이드바·하단 메뉴·화면 라우팅이 공유하는 메뉴 항목을 정의하는 모듈
export type View = 'dashboard' | 'kana' | 'n5' | 'words' | 'practice' | 'quiz';

interface MenuItem {
  view: View;
  label: string;
  icon: string;
  shortLabel?: string;
}

export const MENU_ITEMS: MenuItem[] = [
  { view: 'dashboard', label: '홈', icon: '🏠' },
  { view: 'kana', label: '히라가나·가타카나', shortLabel: '가나', icon: '가' },
  { view: 'n5', label: 'N5 종합', shortLabel: 'N5', icon: '📘' },
  { view: 'words', label: '단어장', icon: '📚' },
  { view: 'practice', label: '연습', shortLabel: '연습', icon: '🧩' },
  { view: 'quiz', label: '학습', icon: '🎯' },
];

export function isView(value: string): value is View {
  return MENU_ITEMS.some((item) => item.view === value);
}
