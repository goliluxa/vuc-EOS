import React from 'react';
import { Calendar, BookMarked, BookOpen, UserCircle, CalendarCheck, ArrowLeft, FolderArchive, Users, Award, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LIBRARY_LINK } from '../../../services/libraryLink';
import { useSiteSettings } from '../../../context/SiteSettingsContext';

export type CadetLmsSection = 'schedule' | 'courses' | 'grades' | 'storage' | 'personnel' | 'profile' | 'events';

interface CadetSidebarProps {
  activeSection: CadetLmsSection;
  onSelectSection: (section: CadetLmsSection) => void;
  onCloseMobileMenu?: () => void;
  userRole?: string;
}

export const CadetSidebar: React.FC<CadetSidebarProps> = ({
  activeSection,
  onSelectSection,
  onCloseMobileMenu,
  userRole = 'cadet',
}) => {
  const { logoUrl } = useSiteSettings();
  const isCadet = userRole === 'cadet';
  const isAdmin = userRole === 'admin';

  return (
    <aside className="min-h-full w-64 max-w-full bg-white border-r border-surface-border flex flex-col justify-between select-none">
      {/* Top Header with VUC Logo */}
      <div>
        <div className="h-16 flex items-center justify-between border-b border-surface-border px-4">
          {onCloseMobileMenu && (
            <button type="button" onClick={onCloseMobileMenu} aria-label="Закрыть меню" className="order-last grid h-11 w-11 shrink-0 place-items-center rounded-md text-content-secondary hover:bg-slate-100">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <Link
            to="/portal"
            className="flex items-center gap-2.5 min-w-0 group"
            title="Перейти в главное меню"
          >
            <img
              src={logoUrl}
              alt="Эмблема Военного учебного центра"
              className="w-8 h-8 object-contain shrink-0 drop-shadow-xs transition-transform duration-200 group-hover:scale-105"
              width={32}
              height={32}
            />
            <span className="text-sm font-bold leading-tight text-navy-deep">Учебный портал ВУЦ</span>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav aria-label="Разделы учебного портала" className="p-2 space-y-1 max-lg:[&>button]:min-h-11">
          {/* 1. Расписание занятий */}
            <button
              type="button"
              onClick={() => onSelectSection('schedule')}
              aria-current={activeSection === 'schedule' ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
                activeSection === 'schedule'
                  ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                  : 'text-content-primary hover:bg-slate-100 font-medium'
              }`}
              title="Учебная деятельность"
            >
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  activeSection === 'schedule' ? 'text-military-blue' : 'text-slate-500'
                }`}
              />
              <span>Учебная деятельность</span>
            </button>

          {/* 2. Курсы */}
          <button
            type="button"
            onClick={() => onSelectSection('courses')}
            aria-current={activeSection === 'courses' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
              activeSection === 'courses'
                ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                : 'text-content-primary hover:bg-slate-100 font-medium'
            }`}
            title="Курсы военной подготовки"
          >
            <BookMarked
              className={`w-4 h-4 shrink-0 ${
                activeSection === 'courses' ? 'text-military-blue' : 'text-slate-500'
              }`}
            />
            <span>Курсы</span>
          </button>
          <Link to={LIBRARY_LINK} reloadDocument className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-xs font-medium text-content-primary hover:bg-slate-100 sm:text-sm">
            <BookOpen className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            Библиотека
          </Link>

          {/* 2.1 Успеваемость (Зачётка) - только для курсантов */}
          {isCadet && (
            <button
              type="button"
              onClick={() => onSelectSection('grades')}
              aria-current={activeSection === 'grades' ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
                activeSection === 'grades'
                  ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                  : 'text-content-primary hover:bg-slate-100 font-medium'
              }`}
              title="Электронная зачётная книжка и успеваемость"
            >
              <Award
                className={`w-4 h-4 shrink-0 ${
                  activeSection === 'grades' ? 'text-military-blue' : 'text-slate-500'
                }`}
              />
              <span>Успеваемость</span>
            </button>
          )}

          {/* 2.5 Хранилище файлов (внутренняя секция LMS) */}
          {!isCadet && (
          <button
            type="button"
            onClick={() => onSelectSection('storage')}
            aria-current={activeSection === 'storage' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
              activeSection === 'storage'
                ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                : 'text-content-primary hover:bg-slate-100 font-medium'
            }`}
            title="Облачное файловое хранилище"
          >
            <FolderArchive
              className={`w-4 h-4 shrink-0 ${
                activeSection === 'storage' ? 'text-military-blue' : 'text-slate-500'
              }`}
            />
            <span>Хранилище</span>
          </button>
          )}

          {/* 3. Профиль */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onSelectSection('personnel')}
              aria-current={activeSection === 'personnel' ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
                activeSection === 'personnel'
                  ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                  : 'text-content-primary hover:bg-slate-100 font-medium'
              }`}
              title="Реестр личного состава"
            >
              <Users
                className={`w-4 h-4 shrink-0 ${
                  activeSection === 'personnel' ? 'text-military-blue' : 'text-slate-500'
                }`}
              />
              <span>Личный состав</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectSection('profile')}
            aria-current={activeSection === 'profile' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
              activeSection === 'profile'
                ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                : 'text-content-primary hover:bg-slate-100 font-medium'
            }`}
            title="Личный профиль"
          >
            <UserCircle
              className={`w-4 h-4 shrink-0 ${
                activeSection === 'profile' ? 'text-military-blue' : 'text-slate-500'
              }`}
            />
            <span>Профиль</span>
          </button>

          {!isCadet && (
          <button
            type="button"
            onClick={() => onSelectSection('events')}
            aria-current={activeSection === 'events' ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs sm:text-sm transition-colors cursor-pointer ${
              activeSection === 'events'
                ? 'bg-blue-50/90 text-military-blue font-semibold border border-blue-200/70 shadow-xs'
                : 'text-content-primary hover:bg-slate-100 font-medium'
            }`}
            title="План военных мероприятий и смотров"
          >
            <CalendarCheck
              className={`w-4 h-4 shrink-0 ${
                activeSection === 'events' ? 'text-military-blue' : 'text-slate-500'
              }`}
            />
            <span>Мероприятия</span>
          </button>
          )}
        </nav>
      </div>

      {/* Bottom Main Menu link */}
      <div className="p-2 border-t border-surface-border">
        <Link
          to="/portal"
          className="flex items-center gap-3 px-3 py-2 rounded-md text-xs text-content-secondary hover:text-navy-deep hover:bg-slate-100 transition-colors"
          title="Вернуться на экран выбора"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>В главное меню</span>
        </Link>
      </div>
    </aside>
  );
};
