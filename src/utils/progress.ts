import type { CurriculumLesson, UserProgress } from '../types/index.ts';
import { isLessonComplete } from '../data/curriculum.ts';

export function completeLessonIfNeeded(
  progress: UserProgress,
  lesson: CurriculumLesson | null | undefined,
): UserProgress {
  if (!lesson || progress.completedLessonIds.includes(lesson.id) || !isLessonComplete(lesson, progress)) {
    return progress;
  }
  return {
    ...progress,
    completedLessonIds: [...progress.completedLessonIds, lesson.id],
  };
}
