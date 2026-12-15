import { ArrowLeft, Award, BookMarked, BookOpen, Calendar, CalendarCheck, FolderArchive, UserCircle, Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../../components/BrandLogo';
import { LIBRARY_LINK } from '../../../services/libraryLink';
import { UserRole } from '../../../types/admin';

export type CadetLmsSection = 'schedule' | 'courses' | 'grades' | 'storage' | 'personnel' | 'profile' | 'events';

interface CadetSidebarProps {
  activeSection: CadetLmsSection;
  onSelectSection: (section: CadetLmsSection) => void;
  userRole?: UserRole;
  onClose?: () => void;
}

const items = [
  { section: 'schedule', label: 'Учебная деятельность', icon: Calendar },
  { section: 'courses', label: 'Курсы', icon: BookMarked },
  { section: 'grades', label: 'Успеваемость', icon: Award, roles: ['cadet'] },
  { section: 'storage', label: 'Хранилище', icon: FolderArchive, roles: ['teacher', 'admin'] },
  { section: 'personnel', label: 'Личный состав', icon: Users, roles: ['admin'] },
  { section: 'profile', label: 'Профиль', icon: UserCircle },
  { section: 'events', label: 'Мероприятия', icon: CalendarCheck, roles: ['teacher', 'admin'] },
] satisfies { section: CadetLmsSection; label: string; icon: typeof Calendar; roles?: UserRole[] }[];

export function workspaceItems(role: UserRole) {
  return items.filter(item => !item.roles || item.roles.some(allowed => allowed === role));
}

export function CadetSidebar({ activeSection, onSelectSection, userRole = 'cadet', onClose }: CadetSidebarProps) {
  return (
    <aside className="workspace-sidebar">
      <div>
        <div className="flex min-h-[4.75rem] items-center justify-between gap-2 border-b border-white/10 px-3">
          <BrandLogo size="sm" to="/portal" inverse />
          {onClose && <button type="button" autoFocus aria-label="Закрыть меню" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/20 text-white hover:bg-white/10"><X size={18} aria-hidden="true" /></button>}
        </div>
        <nav aria-label="Разделы кабинета" className="space-y-1 px-3 py-4">
          {workspaceItems(userRole).map(({ section, label, icon: Icon }) => (
            <button type="button" key={section} onClick={() => onSelectSection(section)} aria-current={activeSection === section ? 'page' : undefined} className="workspace-link">
              <Icon size={17} className="shrink-0" aria-hidden="true" />{label}
            </button>
          ))}
          <a href={LIBRARY_LINK} className="workspace-link"><BookOpen size={17} aria-hidden="true" /> Библиотека</a>
        </nav>
      </div>
      <div className="border-t border-white/10 p-3">
        <Link to="/portal" className="workspace-link"><ArrowLeft size={17} aria-hidden="true" /> В главное меню</Link>
      </div>
    </aside>
  );
}
