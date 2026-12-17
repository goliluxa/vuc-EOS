import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, User } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { CadetStorageSection } from '../cadet/lms/CadetStorageSection';

export const StoragePage: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser, logout } = useAuth();

  const handleLogout = () => {
    void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-bg text-content-primary">
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-surface-border sticky top-0 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" asLink={false} />
            <span className="hidden sm:inline-block px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              Облачное хранилище ВУЦ
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-navy-deep bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>В меню</span>
            </Link>

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-surface-border text-xs">
              <div className="w-7 h-7 rounded-full bg-blue-50 text-military-blue flex items-center justify-center font-bold">
                <User className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-navy-deep truncate max-w-[160px]">
                {currentUser?.fullName || 'Пользователь'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Выйти"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-military-red hover:bg-red-50 rounded-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <CadetStorageSection />
      </main>
    </div>
  );
};
