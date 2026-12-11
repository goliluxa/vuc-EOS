import React, { useState } from 'react';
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
    : ['courses', 'grades', 'storage', 'profile', 'events', 'personnel'];
  const activeSection = sections.find((item) => item === section) ?? (isCadet ? 'schedule' : 'courses');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
        return 'Электронная зачётная книжка и успеваемость';
      case 'storage':
        return 'Облачное файловое хранилище ВУЦ';
      case 'profile':
        return isCadet ? 'Личный профиль курсанта' : 'Личный профиль преподавателя';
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
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen z-30">
        <CadetSidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          userRole={currentCadet?.role}
        />
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Мобильное меню LMS"
        >
          <div
            className="fixed inset-0 bg-navy-deep/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-64 bg-white animate-slide-up">
            <CadetSidebar
              activeSection={activeSection}
              userRole={currentCadet?.role}
              onSelectSection={(sec) => {
                handleSelectSection(sec);
                setIsMobileMenuOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <CadetTopbar
          title={getSectionTitle()}
          description=""
          cadet={currentCadet}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-3 sm:py-4">
          {activeSection === 'schedule' && (
            <CadetScheduleSection initialPlatoon={currentCadet?.platoon || currentCadet?.studyGroup || ''} />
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
