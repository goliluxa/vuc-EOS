import { ArrowLeft, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { CadetStorageSection } from '../cadet/lms/CadetStorageSection';

export function StoragePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-surface-bg">
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-2">
          <BrandLogo size="sm" to="/portal" />
          <div className="flex shrink-0 gap-2">
            <Link to="/portal" aria-label="В кабинет" className="portal-button portal-secondary px-3"><ArrowLeft size={17} aria-hidden="true" /><span className="hidden sm:inline">В кабинет</span></Link>
            <button type="button" aria-label="Выйти" className="portal-button portal-secondary px-3" onClick={() => {
              void logout().then(() => navigate('/')).catch(() => window.alert('Не удалось выйти. Повторите попытку.'));
            }}><LogOut size={17} aria-hidden="true" /><span className="hidden sm:inline">Выйти</span></button>
          </div>
        </div>
      </header>
      <main className="site-container space-y-5 py-5 sm:py-8">
        <h1 className="text-3xl font-bold tracking-tight text-navy-deep sm:text-4xl">Файловое хранилище</h1>
        <CadetStorageSection />
      </main>
    </div>
  );
}
