import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { CadetSidebar, CadetLmsSection } from './CadetSidebar';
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
  const sections: CadetLmsSection[] = isCadet
    ? ['schedule', 'courses', 'grades', 'profile']
    : ['schedule', 'courses', 'storage', 'profile', 'events'];
  if (isAdmin) sections.push('personnel');
  const activeSection = sections.find((item) => item === section) ?? (isCadet ? 'schedule' : 'courses');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenu = useRef<HTMLDialogElement>(null);

  const closeMobileMenu = useCallback(() => {
    mobileMenu.current?.close();
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    const dialog = mobileMenu.current;
    if (!isMobileMenuOpen || !dialog) return;

    const desktop = window.matchMedia('(min-width: 1024px)');
    if (desktop.matches) {
      closeMobileMenu();
      return;
    }
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) closeMobileMenu();
    };

    dialog.showModal();
    desktop.addEventListener('change', handleResize);
    return () => {
      desktop.removeEventListener('change', handleResize);
      dialog.close();
    };
  }, [closeMobileMenu, isMobileMenuOpen]);

  const handleLogout = () => {
    void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.'));
  };

  const handleSelectSection = (section: CadetLmsSection) => {
    if (sections.includes(section)) setParams({ section });
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'schedule':
        return 'Учебная деятельность';
      case 'courses':
        return 'Курсы военной подготовки';
      case 'grades':
        return 'Успеваемость';
      case 'storage':
        return 'Облачное файловое хранилище ВУЦ';
      case 'profile':
        return 'Личный профиль';
      case 'events':
        return 'Военные мероприятия и смотры';
      case 'personnel':
        return 'Реестр личного состава ВУЦ';
      default:
        return 'Учебный процесс';
    }
  };

  return (
    <div className="min-h-screen flex bg-surface-bg text-content-primary">
      {/* Desktop Sidebar */}
      <div className="sticky top-0 z-30 hidden h-screen shrink-0 overflow-y-auto lg:block">
        <CadetSidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          userRole={currentCadet?.role}
        />
      </div>

      {isMobileMenuOpen && (
        <dialog
          id="cadet-mobile-menu"
          ref={mobileMenu}
          aria-label="Меню учебного портала"
          className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-64 max-w-full overflow-y-auto overscroll-contain border-0 bg-white p-0 backdrop:bg-navy-deep/60 lg:hidden"
          onCancel={(event) => {
            event.preventDefault();
            closeMobileMenu();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeMobileMenu();
          }}
        >
          <CadetSidebar
            activeSection={activeSection}
            userRole={currentCadet?.role}
            onCloseMobileMenu={closeMobileMenu}
            onSelectSection={(selected) => {
              handleSelectSection(selected);
              closeMobileMenu();
            }}
          />
        </dialog>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <CadetTopbar
          title={getSectionTitle()}
          description=""
          cadet={currentCadet}
          isMobileMenuOpen={isMobileMenuOpen}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-3 sm:py-4">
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
          {activeSection === 'grades' && isCadet && (
            <CadetZachetkaSection key={currentCadet.id} />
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
