import { CadetCourse, CourseLesson, LessonMaterial } from '../types/cadet';
import { apiRequest } from './api';

const LEGACY_KEY = 'vuc_unified_courses_list';
export type CourseOverview = Pick<CadetCourse, 'id' | 'code' | 'title' | 'totalHours'>;
export type CourseInput = Pick<CadetCourse, 'code' | 'title' | 'department' | 'instructor' | 'description' | 'totalHours'>;
type LessonInput = Omit<CourseLesson, 'id' | 'number'>;
type LessonStatus = NonNullable<CourseLesson['status']>;

function coursePath(id: string) {
  return `/catalog/${encodeURIComponent(id)}`;
}

function lessonPath(courseId: string, lessonId: string) {
  return `${coursePath(courseId)}/lessons/${encodeURIComponent(lessonId)}`;
}

function post<T>(path: string, data?: unknown) {
  return apiRequest<T>(path, { method: 'POST', body: data === undefined ? undefined : JSON.stringify(data) });
}

function put(path: string, data: unknown) {
  return apiRequest<CadetCourse>(path, { method: 'PUT', body: JSON.stringify(data) });
}

export const courseService = {
  listOverviews(signal?: AbortSignal) {
    return apiRequest<CourseOverview[]>('/catalog/overview', { signal });
  },
  list(signal?: AbortSignal) {
    return apiRequest<CadetCourse[]>('/catalog', { signal });
  },
  createCourse(data: CourseInput) {
    return post<CadetCourse>('/catalog', data);
  },
  updateCourse(id: string, data: CourseInput) {
    return put(coursePath(id), data);
  },
  addSectionToCourse(id: string, title: string) {
    return post<CadetCourse>(`${coursePath(id)}/sections`, { title });
  },
  renameSection(courseId: string, sectionId: string, title: string) {
    return put(`${coursePath(courseId)}/sections/${encodeURIComponent(sectionId)}`, { title });
  },
  addLessonToCourse(id: string, lesson: LessonInput) {
    return post<CadetCourse>(`${coursePath(id)}/lessons`, lesson);
  },
  updateLesson(courseId: string, lessonId: string, lesson: LessonInput) {
    return put(lessonPath(courseId, lessonId), lesson);
  },
  addMaterial(courseId: string, lessonId: string, material: LessonMaterial) {
    return post<CadetCourse>(`${lessonPath(courseId, lessonId)}/materials`, material);
  },
  updateMaterial(courseId: string, lessonId: string, material: LessonMaterial) {
    return put(`${lessonPath(courseId, lessonId)}/materials/${encodeURIComponent(material.id)}`, material);
  },
  archiveLesson(courseId: string, lessonId: string) {
    return apiRequest<CadetCourse>(lessonPath(courseId, lessonId), { method: 'DELETE' });
  },
  restoreLesson(courseId: string, lessonId: string) {
    return post<CadetCourse>(`${lessonPath(courseId, lessonId)}/restore`);
  },
  moveLesson(courseId: string, lessonId: string, direction: 'up' | 'down') {
    return post<CadetCourse>(`${lessonPath(courseId, lessonId)}/move?direction=${direction}`);
  },
  updateLessonStatus(courseId: string, lessonId: string, status: LessonStatus, scheduledDate?: string) {
    return apiRequest<CadetCourse>(`${lessonPath(courseId, lessonId)}/status`, {
      method: 'PATCH', body: JSON.stringify({ status, scheduledDate }),
    });
  },
  hasBrowserCatalog() {
    try { return Boolean(localStorage.getItem(LEGACY_KEY)); } catch { return false; }
  },
  importBrowserCatalog() {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) throw new Error('В браузере нет сохранённого каталога.');
    return post<CadetCourse[]>('/catalog/import', JSON.parse(raw));
  },
};

export function groupCourseLessons(course: CadetCourse) {
  const sections = [...(course.sections ?? [])].sort((a, b) => a.order - b.order);
  const knownIds = new Set(sections.map((section) => section.id));
  const groups = sections.map((section) => ({
    ...section,
    lessons: course.lessons.filter((lesson) => lesson.sectionId === section.id),
  }));
  const unassigned = course.lessons.filter((lesson) => !lesson.sectionId || !knownIds.has(lesson.sectionId));
  if (unassigned.length || !groups.length) groups.push({ id: 'unassigned', title: 'Темы дисциплины', order: 0, lessons: unassigned });
  return groups;
}

export function materialHref(url: LessonMaterial['url']): string | undefined {
  if (!url) return;
  try {
    const parsed = new URL(url);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
}
