// 설정 화면에서 단어·N5 학습 데이터를 JSON 파일로 내보내고 가져오는 컴포넌트
import { useRef, useState } from 'react';
import type { UserProgress } from '@/types';
import type { N5Progress } from '@/types/n5';
import { Button } from '@/components/ui/Button';
import { useProgressBackup } from '@/hooks/useProgressBackup';

interface ProgressBackupProps {
  progress: UserProgress;
  n5Progress: N5Progress;
  onRestoreProgress: (progress: UserProgress, persist?: boolean) => void;
  onRestoreN5Progress: (progress: N5Progress, persist?: boolean) => void;
}

export function ProgressBackup(props: ProgressBackupProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const { getBackupJson, importBackup } = useProgressBackup(props);

  const exportBackup = () => {
    const blob = new Blob([getBackupJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jp-vocab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice({ ok: true, message: '백업 파일을 내보냈어요. 안전한 곳에 보관해 주세요.' });
  };

  const readBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const result = importBackup(await file.text());
      setNotice({ ok: result.ok, message: result.message });
    } catch {
      setNotice({ ok: false, message: '파일을 읽지 못했어요. 기존 데이터는 변경하지 않았습니다.' });
    } finally {
      input.value = '';
    }
  };

  return (
    <section className="border-t border-border pt-6" aria-labelledby="backup-title">
      <h2 id="backup-title" className="text-lg font-bold text-ink">학습 데이터 백업</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        단어 학습 진도와 N5 진도를 하나의 JSON 파일로 저장해요. 가져올 때는 파일 전체를 검사한 후 바꾸므로, 잘못된 파일은 기존 데이터를 변경하지 않아요.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={exportBackup}>JSON 내보내기</Button>
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>JSON 가져오기</Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="학습 데이터 백업 JSON 파일"
          onChange={readBackup}
        />
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">가져오기 전에 현재 데이터를 한 번 내보내 두면 더 안전해요.</p>
      <div aria-live="polite">
        {notice && (
          <p role={notice.ok ? 'status' : 'alert'} className={`mt-3 rounded-button px-3 py-2 text-sm leading-6 ${notice.ok ? 'bg-accent/10 text-accent' : 'bg-coral/10 text-coral'}`}>
            {notice.message}
          </p>
        )}
      </div>
    </section>
  );
}
