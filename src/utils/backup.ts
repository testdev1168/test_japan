// 단어·N5 진도를 하나의 버전된 JSON으로 검증하고 쓰기 실패 시 이전 값을 복구하는 모듈
import type { BackupImportResult, ProgressBackup, UserProgress } from '../types/index.ts';
import type { N5Progress } from '../types/n5.ts';
import { isN5Progress } from './n5-progress-validation.ts';
import { N5_PROGRESS_STORAGE_KEY } from './n5-storage.ts';
import { isUserProgress } from './progress-validation.ts';
import { isRecord, isValidTimestamp } from './storage-utils.ts';
import { PROGRESS_STORAGE_KEY } from './storage.ts';

const INVALID_BACKUP_MESSAGE = '올바른 JP VOCAB 백업 파일이 아니에요. 기존 데이터는 변경하지 않았습니다.';

export function createProgressBackup(
  userProgress: UserProgress,
  n5Progress: N5Progress,
  exportedAt = new Date().toISOString(),
): ProgressBackup {
  return { app: 'jp-vocab', version: 1, exportedAt, userProgress, n5Progress };
}

export function serializeProgressBackup(backup: ProgressBackup): string {
  return JSON.stringify(backup, null, 2);
}

export function parseProgressBackup(raw: string): ProgressBackup | null {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!isRecord(value) || value.app !== 'jp-vocab' || value.version !== 1) return null;
    if (!isValidTimestamp(value.exportedAt)) return null;
    if (!isUserProgress(value.userProgress) || !isN5Progress(value.n5Progress)) return null;
    return {
      app: 'jp-vocab',
      version: 1,
      exportedAt: value.exportedAt,
      userProgress: value.userProgress,
      n5Progress: value.n5Progress,
    };
  } catch {
    return null;
  }
}

type RawRead = { ok: true; value: string | null } | { ok: false };
export type BackupWriteResult =
  | { ok: true }
  | { ok: false; rollback: 'not-needed' | 'succeeded' | 'failed' };

function readRaw(key: string): RawRead {
  try {
    return { ok: true, value: localStorage.getItem(key) };
  } catch {
    return { ok: false };
  }
}

function restoreRaw(key: string, raw: string | null): boolean {
  try {
    if (raw === null) localStorage.removeItem(key);
    else localStorage.setItem(key, raw);
    return true;
  } catch {
    return false;
  }
}

export function writeProgressBackupAtomic(backup: ProgressBackup): BackupWriteResult {
  const previousUser = readRaw(PROGRESS_STORAGE_KEY);
  const previousN5 = readRaw(N5_PROGRESS_STORAGE_KEY);
  if (!previousUser.ok || !previousN5.ok) return { ok: false, rollback: 'not-needed' };
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(backup.userProgress));
    localStorage.setItem(N5_PROGRESS_STORAGE_KEY, JSON.stringify(backup.n5Progress));
    return { ok: true };
  } catch {
    const userRestored = restoreRaw(PROGRESS_STORAGE_KEY, previousUser.value);
    const n5Restored = restoreRaw(N5_PROGRESS_STORAGE_KEY, previousN5.value);
    return { ok: false, rollback: userRestored && n5Restored ? 'succeeded' : 'failed' };
  }
}

export function importProgressBackup(raw: string): BackupImportResult {
  const backup = parseProgressBackup(raw);
  if (!backup) return { ok: false, message: INVALID_BACKUP_MESSAGE };
  const written = writeProgressBackupAtomic(backup);
  if (!written.ok) {
    const message = written.rollback === 'not-needed'
      ? '이전 저장 데이터를 읽지 못해 복원을 시작하지 않았어요.'
      : written.rollback === 'succeeded'
        ? '저장하지 못했어요. 기존 데이터를 복구했습니다.'
        : '저장 중 오류가 발생했습니다. 일부 데이터는 복구 확인이 필요해요.';
    return { ok: false, message };
  }
  return { ok: true, message: '단어와 N5 학습 데이터를 복원했어요.', backup };
}
