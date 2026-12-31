// 앱 해시 경로를 화면·서브 탭 상태로 변환하는 순수 함수
import { isLearnTab, isPracticeTab, isView, type LearnTab, type PracticeTab, type View } from '../components/layout/menu.ts';

export interface HashRoute {
  view: View;
  learnTab: LearnTab;
  practiceTab: PracticeTab;
}

const LEGACY_ROUTES: Record<string, Partial<HashRoute>> = {
  kana: { view: 'learn', learnTab: 'kana' },
  n5: { view: 'learn', learnTab: 'grammar' },
  'n5/grammar': { view: 'learn', learnTab: 'grammar' },
  'n5/reading': { view: 'learn', learnTab: 'reading' },
  'n5/mock': { view: 'practice', practiceTab: 'mock' },
  'n5/review': { view: 'practice', practiceTab: 'srs' },
  'n5/kanji': { view: 'learn', learnTab: 'kanji' },
  drills: { view: 'practice', practiceTab: 'drills' },
  conversation: { view: 'practice', practiceTab: 'conversation' },
};

export function parseHashRoute(hash: string): HashRoute {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  const parts = path.split('/');
  const base: HashRoute = { view: 'dashboard', learnTab: 'kana', practiceTab: 'srs' };

  if (parts[0] === 'learn') {
    return { ...base, view: 'learn', learnTab: parts[1] && isLearnTab(parts[1]) ? parts[1] : 'kana' };
  }
  if (parts[0] === 'practice') {
    return { ...base, view: 'practice', practiceTab: parts[1] && isPracticeTab(parts[1]) ? parts[1] : 'srs' };
  }

  const legacy = LEGACY_ROUTES[path];
  if (legacy) return { ...base, ...legacy };

  return { ...base, view: isView(parts[0]) ? parts[0] : 'dashboard' };
}

export function createLearnHash(tab: LearnTab): string {
  return `#/learn/${tab}`;
}

export function createPracticeHash(tab: PracticeTab): string {
  return `#/practice/${tab}`;
}
