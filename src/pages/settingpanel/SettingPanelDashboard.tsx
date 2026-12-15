import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, LogOut, Shield, ArrowLeft, BookOpen, BookMarked } from 'lucide-react';
import { LIBRARY_LINK } from '../../services/libraryLink';
import { BrandLogo } from '../../components/BrandLogo';
import { UsersTable } from './components/UsersTable';
import { CreateUserModal } from './components/CreateUserModal';
import { userStorageService } from '../../services/userStorageService';
import { errorMessage } from '../../services/api';
import { CreateUserPayload, ManagedUser } from '../../types/admin';

interface SettingPanelDashboardProps {
  onLogout: () => void;
  adminUsername: string;
  adminRoleLabel?: string;
}

export const SettingPanelDashboard: React.FC<SettingPanelDashboardProps> = ({
  onLogout,
  adminUsername,
  adminRoleLabel,
}) => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [issue, setIssue] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    void userStorageService.getUsers(controller.signal).then(setUsers).catch((error: unknown) => {
      if (!controller.signal.aborted) setIssue(errorMessage(error));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const handleCreateUser = async (payload: CreateUserPayload) => {
    const created = await userStorageService.createUser(payload);
    setUsers((previous) => [...previous, created]);
  };

  const handleSuspendUser = async (id: string) => {
    await userStorageService.suspendUser(id);
    setUsers((previous) => previous.map((user) => user.id === id ? { ...user, status: 'suspended' } : user));
  };

  const handleAssignment = async (id: string, group: string, platoon: string) => {
    const updated = await userStorageService.updateAssignment(id, group, platoon);
    setUsers((previous) => previous.map((user) => user.id === id ? updated : user));
  };

  return (
    <div className="min-h-screen flex bg-surface-bg text-content-primary">
      {/* Left Sidebar for Officer */}
      <aside className="workspace-sidebar sticky top-0 hidden h-screen shrink-0 lg:flex">
        <div>
          <div className="flex min-h-[4.75rem] items-center border-b border-white/10 px-4">
            <BrandLogo size="sm" to="/portal" inverse />
          </div>
          <nav aria-label="Панель управления" className="space-y-1 px-3 py-4">
            <span aria-current="page" className="workspace-link"><Users size={17} aria-hidden="true" /> Пользователи</span>
            <Link to="/cadet/lms?section=courses" className="workspace-link"><BookMarked size={17} aria-hidden="true" /> Курсы</Link>
            <a href={LIBRARY_LINK} className="workspace-link"><BookOpen size={17} aria-hidden="true" /> Библиотека</a>
          </nav>
        </div>

        {/* Bottom Navigation Link */}
        <div className="border-t border-white/10 p-3">
          <Link
            to="/portal"
            className="workspace-link"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>В главное меню</span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="workspace-bar">
          <div className="flex min-h-16 items-center justify-between gap-2 px-3 py-1.5 sm:px-7 lg:min-h-[4.75rem] lg:px-8">
            <div className="flex min-w-0 items-center gap-2">
              <Link to="/portal" aria-label="В главное меню" className="portal-button portal-secondary px-2.5 lg:hidden"><ArrowLeft size={17} aria-hidden="true" /></Link>
              <Shield size={20} className="hidden shrink-0 text-navy-brand lg:block" aria-hidden="true" />
              <h1 className="text-base font-bold leading-tight tracking-tight text-navy-deep sm:text-xl">Личный состав ВУЦ</h1>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden text-xs sm:grid">
                <span className="font-semibold text-navy-deep">{adminUsername}</span>
                <span className="text-content-secondary">{adminRoleLabel || 'Администратор'}</span>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="portal-button portal-secondary px-3"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Выйти</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="workspace-main space-y-6">
        <div className="animate-fade-in">
            {issue && <p role="alert" className="mb-3 text-military-red">{issue}</p>}
            {loading ? <p role="status">Загружаем пользователей…</p> : <UsersTable
              users={users}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
              onSuspendUser={handleSuspendUser}
              onSaveAssignment={handleAssignment}
            />}
        </div>
      </main>
      </div>

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreateUser}
      />
    </div>
  );
};
