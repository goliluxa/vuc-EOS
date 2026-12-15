import React, { useEffect, useRef } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { CadetSidebar, CadetLmsSection, workspaceItems } from './CadetSidebar';
import { CadetTopbar } from './CadetTopbar';
import { CadetScheduleSection } from './CadetScheduleSection';
import { CadetCoursesSection } from './CadetCoursesSection';
import { CadetProfileSection } from './CadetProfileSection';
import { TeacherProfileSection } from './TeacherProfileSection';
import { CadetEventsSection } from './CadetEventsSection';
import { CadetStorageSection } from './CadetStorageSection';
import { CadetZachetkaSection } from './CadetZachetkaSection';
import { useAuth } from '../../../context/AuthContext';

export const CadetLmsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentCadet, logout } = useAuth();
  const isTeacher = currentCadet?.role === 'teacher';
  const isCadet = currentCadet?.role === 'cadet';
  const isAdmin = currentCadet?.role === 'admin';
  const canManageCourses = isTeacher || isAdmin;

  const [params, setParams] = useSearchParams();
  const section = params.get('section');
  const sections = workspaceItems(currentCadet?.role ?? 'cadet').map(item => item.section);
  const defaultSection = isCadet ? 'schedule' : 'courses';
  const activeSection = sections.find(item => item === section) ?? defaultSection;
  const mobileMenu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) mobileMenu.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  const handleLogout = () => {
    void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.'));
  };

  const handleSelectSection = (section: CadetLmsSection) => {
    if (sections.includes(section)) setParams({ section });
  };

  if (section && section !== activeSection) {
    return <Navigate to={`/cadet/lms?section=${defaultSection}`} replace />;
  }

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'schedule':
        return 'Учебная деятельность';
      case 'courses':
        return 'Курсы военной подготовки';
      case 'grades':
        return 'Успеваемость';
      case 'storage':
        return 'Файловое хранилище';
      case 'profile':
        return 'Личный профиль';
      case 'events':
        return 'Мероприятия';
      case 'personnel':
        return 'Реестр личного состава ВУЦ';
      default:
        return 'Учебный процесс';
    }
  };

  return (
    <div className="min-h-screen flex bg-surface-bg text-content-primary">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen z-30">
        <CadetSidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          userRole={currentCadet?.role}
        />
      </div>

      <dialog ref={mobileMenu} aria-label="Разделы учебного портала"
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-60 max-w-[90vw] bg-transparent p-0 backdrop:bg-navy-deep/60"
        onClick={(event) => { if (event.target === event.currentTarget) mobileMenu.current?.close(); }}>
        <CadetSidebar
          activeSection={activeSection}
          userRole={currentCadet?.role}
          onClose={() => mobileMenu.current?.close()}
          onSelectSection={(sec) => {
            mobileMenu.current?.close();
            handleSelectSection(sec);
          }}
        />
      </dialog>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <CadetTopbar
          title={getSectionTitle()}
          description=""
          cadet={currentCadet}
          onOpenMobileMenu={() => mobileMenu.current?.showModal()}
          onLogout={handleLogout}
        />

        <main className="workspace-main">
          {activeSection === 'schedule' && (
            <CadetScheduleSection canEdit={canManageCourses} />
          )}
          {activeSection === 'courses' && (
            <CadetCoursesSection
              selectedCourseId={params.get('course')}
              selectedTopicId={params.get('topic')}
              selectedSectionId={params.get('module')}
              onSelectCourse={(course) => setParams(course ? { section: 'courses', course } : { section: 'courses' })}
              onCloseTopic={() => setParams((previous) => {
                const restored = new URLSearchParams(previous);
                restored.delete('topic');
                return restored;
              }, { replace: true })}
              isTeacher={canManageCourses}
              instructorName={currentCadet?.fullName}
            />
          )}
          {activeSection === 'grades' && (
            <CadetZachetkaSection />
          )}
          {activeSection === 'storage' && !isCadet && (
            <CadetStorageSection />
          )}
          {activeSection === 'events' && (
            <CadetEventsSection />
          )}
          {activeSection === 'personnel' && isAdmin && <Navigate to="/settingpanel" />}
          {activeSection === 'profile' && (
            !isCadet ? (
              <TeacherProfileSection
                user={currentCadet}
                onNavigateToCourses={() => handleSelectSection('courses')}
              />
            ) : (
              <CadetProfileSection user={currentCadet} />
            )
          )}
        </main>
      </div>
    </div>
  );
};
