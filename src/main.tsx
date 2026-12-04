import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './globals.css';

// Netlify "Powered by Netlify" 배지 제거 — Shadow DOM 포함 agresív監視
(function removeNetlifyBadge() {
  const isBottomFixed = (el: Element) => {
    const style = window.getComputedStyle(el);
    if (style.position !== 'fixed') return false;
    const rect = el.getBoundingClientRect();
    return rect.bottom > window.innerHeight - 120 && rect.height < 100;
  };

  const removeFromTree = (root: ParentNode) => {
    // 텍스트 기반 검색
    root.querySelectorAll('*').forEach((el) => {
      const text = (el.textContent ?? '').toLowerCase();
      if ((text.includes('powered by netlify') || text.includes('netlify')) && isBottomFixed(el)) {
        el.remove();
      }
    });
    // 클래스/ID 기반
    root.querySelectorAll('[class*="netlify" i], [id*="netlify" i]').forEach((el) => {
      if (isBottomFixed(el)) el.remove();
    });
    // 하단 fixed 컨테이너 전체 (배지가 들어있는 래퍼 통째로)
    const fixedBottom = Array.from(root.querySelectorAll('div, aside, section'))
      .filter(isBottomFixed);
    fixedBottom.forEach((el) => {
      const text = (el.textContent ?? '').toLowerCase();
      if (text.includes('netlify') || text.includes('powered by')) el.remove();
    });
    // Shadow DOM 내부도 검색
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) {
        el.shadowRoot.querySelectorAll('*').forEach((inner) => {
          const text = (inner.textContent ?? '').toLowerCase();
          if (text.includes('netlify') || text.includes('powered by')) inner.remove();
        });
      }
    });
  };

  const remove = () => removeFromTree(document.body);

  remove();
  // DOM 변화 실시간 감시
  const observer = new MutationObserver(() => remove());
  observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  // 0.3초마다 강제 제거 (놓치는 경우 대비)
  setInterval(remove, 300);
})();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
