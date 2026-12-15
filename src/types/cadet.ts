import { UserRole } from './admin';

export interface CadetSessionUser {
  id: string;
  login: string;
  fullName: string;
  role: UserRole;
  unitOrDepartment: string; // e.g. "Взвод 141 (Связь)", "Кафедра ОВП", "Учебная часть"
  militaryRank?: string; // e.g. "Курсант", "Преподаватель", "Начальник", "Администратор"
  phone: string | null;
  email: string | null;
  studyGroup: string | null;
  platoon: string | null;
}

export interface LessonMaterial {
  id: string;
  title: string;
  type: 'presentation' | 'document' | 'manual' | 'test' | 'assignment' | 'lecture';
  fileName: string;
  fileSize: string;
  format: 'PPTX' | 'PDF' | 'DOCX' | 'TXT' | 'LINK';
  url?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface CourseLesson {
  id: string;
  number: number;
  title: string;
  description: string;
  hours: number;
  instructor: string;
  materials: LessonMaterial[];
  status?: 'published' | 'draft' | 'scheduled';
  scheduledDate?: string;
  sectionId?: string;
  questions?: QuizQuestion[];
  assignmentText?: string;
  deadlineDate?: string;
}

export interface CourseSection {
  id: string;
  title: string;
  description?: string;
  order: number;
}

export interface CadetCourse {
  id: string;
  code: string;
  title: string;
  department: string;
  instructor: string;
  totalHours: number;
  completedHours: number;
  description: string;
  sections?: CourseSection[];
  lessons: CourseLesson[];
  isDraft?: boolean;
}
