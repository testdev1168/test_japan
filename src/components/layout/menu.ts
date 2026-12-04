export type View = 'dashboard' | 'kana' | 'words' | 'quiz';

export const MENU_ITEMS: Array<{ view: View; label: string; icon: string }> = [
  { view: 'dashboard', label: '대시보드', icon: '🏠' },
  { view: 'kana', label: '히라가나·가타카나', icon: 'あ' },
  { view: 'words', label: '단어장', icon: '📚' },
  { view: 'quiz', label: '퀴즈', icon: '🎯' },
];

export function isView(v: string): v is View {
  return MENU_ITEMS.some((m) => m.view === v);
}
