// 하단 내비게이션·사이드바·해시 라우팅이 공유하는 화면 정의
export type View = 'dashboard' | 'learn' | 'practice' | 'words' | 'quiz';

export type LearnTab = 'kana' | 'grammar' | 'reading' | 'kanji';

export type PracticeTab = 'srs' | 'drills' | 'conversation' | 'mock';

export type NavIconKey = 'home' | 'learn' | 'practice' | 'words';

interface MenuItem {
  view: Exclude<View, 'quiz'>;
  label: string;
  shortLabel?: string;
  icon: NavIconKey;
}

export const MENU_ITEMS: MenuItem[] = [
  { view: 'dashboard', label: '홈', icon: 'home' },
  { view: 'learn', label: '학습', icon: 'learn' },
  { view: 'practice', label: '연습', icon: 'practice' },
  { view: 'words', label: '단어장', icon: 'words' },
];

export const LEARN_TABS: Array<{ id: LearnTab; label: string }> = [
  { id: 'kana', label: '가나' },
  { id: 'grammar', label: '문법' },
  { id: 'reading', label: '읽기·듣기' },
  { id: 'kanji', label: '한자' },
];

export const PRACTICE_TABS: Array<{ id: PracticeTab; label: string }> = [
  { id: 'srs', label: 'SRS·퀴즈' },
  { id: 'drills', label: '드릴' },
  { id: 'conversation', label: '회화' },
  { id: 'mock', label: '모의시험' },
];

const VIEWS: readonly View[] = ['dashboard', 'learn', 'practice', 'words', 'quiz'];

export function isView(value: string): value is View {
  return VIEWS.includes(value as View);
}

export function isNavView(value: View): boolean {
  return MENU_ITEMS.some((item) => item.view === value);
}

export function isLearnTab(value: string): value is LearnTab {
  return LEARN_TABS.some((tab) => tab.id === value);
}

export function isPracticeTab(value: string): value is PracticeTab {
  return PRACTICE_TABS.some((tab) => tab.id === value);
}
