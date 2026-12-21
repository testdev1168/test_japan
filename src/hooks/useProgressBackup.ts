// 설정 화면의 JSON 백업 생성과 검증된 복원을 현재 React 상태에 연결하는 훅
import { useCallback } from 'react';
import type { BackupImportResult, UserProgress } from '@/types';
import type { N5Progress } from '@/types/n5';
import { createProgressBackup, importProgressBackup, serializeProgressBackup } from '@/utils/backup';

interface ProgressBackupOptions {
  progress: UserProgress;
  n5Progress: N5Progress;
  onRestoreProgress: (progress: UserProgress, persist?: boolean) => void;
  onRestoreN5Progress: (progress: N5Progress, persist?: boolean) => void;
}

export function useProgressBackup({
  progress,
  n5Progress,
  onRestoreProgress,
  onRestoreN5Progress,
}: ProgressBackupOptions) {
  const getBackupJson = useCallback(() => serializeProgressBackup(
    createProgressBackup(progress, n5Progress),
  ), [progress, n5Progress]);

  const importBackup = useCallback((raw: string): BackupImportResult => {
    const result = importProgressBackup(raw);
    if (result.ok) {
      // 파일 검증과 두 저장소 쓰기가 끝난 뒤에만 화면 상태를 교체한다.
      onRestoreProgress(result.backup.userProgress, false);
      onRestoreN5Progress(result.backup.n5Progress, false);
    }
    return result;
  }, [onRestoreProgress, onRestoreN5Progress]);

  return { getBackupJson, importBackup };
}
