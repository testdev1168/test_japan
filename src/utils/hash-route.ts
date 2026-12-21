// 앱 최상위 해시와 N5 서브 경로를 라우트 상태로 변환하는 순수 함수
import { isView, type View } from '../components/layout/menu.ts';
import type { N5Tab } from '../types/n5.ts';

const N5_TABS: readonly N5Tab[] = ['grammar', 'reading', 'mock', 'review'];

export function isN5Tab(value: string): value is N5Tab {
  return N5_TABS.includes(value as N5Tab);
}

export function parseHashRoute(hash: string): { view: View; n5Tab: N5Tab } {
  const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  const parts = path.split('/');
  if (parts[0] === 'n5' && parts.length <= 2) {
    if (parts.length === 1 || parts[1] === '') return { view: 'n5', n5Tab: 'grammar' };
    if (isN5Tab(parts[1])) return { view: 'n5', n5Tab: parts[1] };
  }
  return { view: isView(path) ? path : 'dashboard', n5Tab: 'grammar' };
}

export function createN5Hash(tab: N5Tab): string {
  return `#/n5/${tab}`;
}
