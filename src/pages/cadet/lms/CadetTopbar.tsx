import React from 'react';
import { Menu, LogOut, User } from 'lucide-react';
import { CadetSessionUser, sessionAssignment } from '../../../types/cadet';
import { roleLabels } from '../../../types/admin';

interface CadetTopbarProps {
  title: string;
  description?: string;
  cadet: CadetSessionUser | null;
  isMobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

export const CadetTopbar: React.FC<CadetTopbarProps> = ({
  title,
  description,
  cadet,
  isMobileMenuOpen,
  onOpenMobileMenu,
  onLogout,
}) => {
  const assignment = cadet ? sessionAssignment(cadet) : '';

  return (
    <header className="h-14 bg-white/95 backdrop-blur-md border-b border-surface-border sticky top-0 z-20 shadow-xs flex items-center justify-between gap-2 px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-content-secondary hover:bg-slate-100 hover:text-navy-deep lg:hidden"
          aria-label="Открыть меню"
          aria-haspopup="dialog"
          aria-expanded={isMobileMenuOpen}
          aria-controls={isMobileMenuOpen ? 'cadet-mobile-menu' : undefined}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="line-clamp-2 text-base sm:text-lg font-bold text-navy-deep leading-tight [overflow-wrap:anywhere]">
            {title}
          </h1>
          {description && (
            <p className="text-xs text-content-secondary hidden sm:block leading-tight">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
          <div className="w-7 h-7 shrink-0 rounded-full bg-blue-50 text-military-blue flex items-center justify-center font-bold">
            <User className="w-3.5 h-3.5" />
          </div>
          {cadet && <div className="hidden min-w-0 max-w-40 flex-col text-left sm:flex xl:max-w-64">
            <span className="truncate font-semibold text-navy-deep leading-tight" title={cadet.fullName}>{cadet.fullName}</span>
            <span className="truncate text-[11px] text-content-secondary leading-tight" title={assignment || undefined}>
              {assignment && <>{assignment}<span className="mx-1 text-slate-300" aria-hidden="true">•</span></>}
              <span className="font-medium text-military-blue">{roleLabels[cadet.role]}</span>
            </span>
          </div>}
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-military-red hover:bg-red-50 border border-transparent hover:border-red-200 rounded-md transition-colors"
          aria-label="Выйти"
          title="Завершить сеанс"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Выйти</span>
        </button>
      </div>
    </header>
  );
};
