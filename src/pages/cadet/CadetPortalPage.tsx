import { ArrowRight, BookMarked, BookOpen, CalendarDays, LogOut, Settings, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { LIBRARY_LINK } from '../../services/libraryLink';

const titles = { admin: 'Управление порталом', teacher: 'Кабинет преподавателя', cadet: 'Кабинет курсанта' };

export function CadetPortalPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  if (!user) return null;

  const handleLogout = () => {
    void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.'));
  };

  const entries = [
    { path: '/cadet/lms?section=schedule', title: 'Расписание', detail: 'Занятия на текущую и следующие недели', icon: CalendarDays },
    { path: '/cadet/lms?section=courses', title: 'Дисциплины и темы', detail: user.role === 'cadet' ? 'Программа и материалы занятий' : 'Учебные программы и публикация тем', icon: BookMarked },
    { path: LIBRARY_LINK, title: 'Электронная библиотека', detail: 'Поиск по каталогу и открытие изданий', icon: BookOpen },
    user.role === 'admin'
      ? { path: '/settingpanel', title: 'Управление пользователями', detail: 'Учётные записи, группы и взводы', icon: Settings }
      : { path: '/cadet/lms?section=profile', title: 'Профиль', detail: 'Персональные данные и настройки входа', icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-surface-bg">
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <button type="button" className="portal-button portal-secondary shrink-0" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" /> Выйти
          </button>
        </div>
      </header>
      <main className="site-container grid gap-5 py-5 sm:gap-6 sm:py-9">
        <section className="portal-ink relative isolate overflow-hidden rounded-[1.5rem] px-5 py-8 sm:px-9 sm:py-10 lg:px-11 lg:py-12">
          <div className="campus-image pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[43%] opacity-70 md:block" aria-hidden="true">
            <img src="/images/vuc-building.jpg" alt="" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#182c43] to-transparent" />
          </div>
          <h1 className="max-w-[35rem] text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{titles[user.role]}</h1>
          <p className="mt-3 break-words text-base text-slate-200 sm:text-lg">{user.fullName}</p>
          {(user.studyGroup || user.platoon) && <p className="mt-2 text-sm text-slate-200">{[user.studyGroup, user.platoon].filter(Boolean).join(' · ')}</p>}
        </section>
        <nav aria-label="Разделы кабинета" className="grid gap-3 sm:grid-cols-2">
          {entries.map(({ path, title, detail, icon: Icon }) => (
            <Link to={path} reloadDocument={path === LIBRARY_LINK} key={path} className="portal-paper group flex items-start gap-4 p-4 transition-all hover:-translate-y-0.5 hover:border-navy-brand/40 sm:p-5">
              <span className="portal-icon"><Icon size={22} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold tracking-tight text-navy-deep sm:text-lg">{title}</h2>
                <p className="mt-1 text-sm leading-snug text-content-secondary">{detail}</p>
              </div>
              <ArrowRight size={17} className="mt-1 shrink-0 text-navy-brand transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
