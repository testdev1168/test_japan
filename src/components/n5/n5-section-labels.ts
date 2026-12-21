// N5 모의시험 영역 ID와 화면에 표시할 한국어 이름에 연결하는 모듈
import type { N5Section } from '@/types/n5';

export const N5_SECTION_LABELS: Record<N5Section, string> = {
  vocabulary: '어휘',
  grammar: '문법',
  reading: '읽기',
  listening: '듣기',
};
