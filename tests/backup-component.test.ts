// 설정 화면의 백업 컨트롤과 앱 연결을 서버 렌더링으로 확인하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('설정 화면은 두 진도를 함께 백업하는 컨트롤을 렌더링한다', async (context) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  context.after(() => server.close());
  const [backupModule, onboardingModule, storageModule, n5StorageModule] = await Promise.all([
    server.ssrLoadModule('/src/components/onboarding/ProgressBackup.tsx'),
    server.ssrLoadModule('/src/components/onboarding/Onboarding.tsx'),
    server.ssrLoadModule('/src/utils/storage.ts'),
    server.ssrLoadModule('/src/utils/n5-storage.ts'),
  ]);
  const progress = storageModule.createDefaultProgress();
  progress.settings.onboarded = true;
  const backup = createElement(backupModule.ProgressBackup, {
    progress,
    n5Progress: n5StorageModule.createDefaultN5Progress(),
    onRestoreProgress: () => {},
    onRestoreN5Progress: () => {},
  });
  const html = renderToString(createElement(onboardingModule.Onboarding, {
    mode: 'settings',
    settings: progress.settings,
    onSave: () => {},
    backupSection: backup,
  }));
  for (const text of ['학습 데이터 백업', 'JSON 내보내기', 'JSON 가져오기', '잘못된 파일은 기존 데이터를 변경하지 않아요', 'application/json,.json']) {
    assert.ok(html.includes(text), text);
  }
  const onboardingSource = await readFile(new URL('../src/components/onboarding/Onboarding.tsx', import.meta.url), 'utf8');
  assert.ok(onboardingSource.includes('setDraft({ ...settings, onboarded: true })'));
  assert.ok(onboardingSource.includes('}, [settings]);'));
});
