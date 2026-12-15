import React from 'react';
import { Menu, LogOut, User } from 'lucide-react';
import { CadetSessionUser } from '../../../types/cadet';
import { roleLabels } from '../../../types/admin';

interface CadetTopbarProps {
  title: string;
  description?: string;
  cadet: CadetSessionUser | null;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

export const CadetTopbar: React.FC<CadetTopbarProps> = ({
  title,
  description,
  cadet,
  onOpenMobileMenu,
  onLogout,
}) => {
  const unit = cadet?.role === 'cadet' ? cadet.studyGroup || cadet.platoon : cadet?.unitOrDepartment;
  return (
    <header className="workspace-bar flex min-h-16 items-center justify-between gap-2 px-3 py-1.5 sm:px-7 lg:min-h-[4.75rem] lg:px-8">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-navy-brand hover:bg-slate-100 lg:hidden"
          aria-label="Открыть меню"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="break-words text-base font-bold leading-tight tracking-tight text-navy-deep sm:text-xl">
            {title}
          </h1>
          {description && (
            <p className="text-xs text-content-secondary hidden sm:block leading-tight">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {cadet && <div className="hidden items-center gap-2 text-xs sm:flex">
          <div className="portal-icon h-9 w-9">
            <User size={17} aria-hidden="true" />
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="max-w-[13rem] truncate font-semibold leading-tight text-navy-deep" title={cadet.fullName}>
              {cadet.fullName}
            </span>
            <span className="text-xs leading-tight text-content-secondary">
              {[unit, roleLabels[cadet.role]].filter(Boolean).join(' · ')}
            </span>
          </div>
        </div>}

        <button
          type="button"
          onClick={onLogout}
          className="portal-button portal-secondary px-3"
          aria-label="Выйти"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Выйти</span>
        </button>
      </div>
    </header>
  );
};
