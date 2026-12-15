import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { errorMessage as requestError } from '../services/api';

export const LoginPage: React.FC = () => {
  const auth = useAuth();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setErrorMessage(null);
    setPending(true);
    try {
      await auth.login(login, password);
    } catch (error) {
      setErrorMessage(requestError(error));
    } finally {
      setPending(false);
    }
  };

  if (auth.user) return <Navigate to={auth.user.role === 'admin' ? '/settingpanel' : '/portal'} replace />;

  return (
    <div className="min-h-screen bg-surface-bg text-content-primary">

      {/* Top Header */}
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-3">
          <BrandLogo size="md" />
          <Link
            to="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-content-secondary hover:text-navy-brand"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>На главную</span>
          </Link>
        </div>
      </header>

      <main className="site-container py-5 sm:py-10 lg:py-14">
        <div className="portal-paper mx-auto grid max-w-5xl overflow-hidden md:grid-cols-[1fr_1.04fr]">
          <div className="relative hidden min-h-[31rem] items-end overflow-hidden bg-navy-deep md:flex">
            <img src="/images/vuc-building.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[42%_center]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101f35] via-[#101f35]/40 to-transparent" />
            <p className="display-serif relative px-7 pb-9 text-3xl leading-tight text-white lg:px-10 lg:text-4xl">Информационная<br /> образовательная<br /> система</p>
          </div>
          <div className="self-center p-5 sm:p-9 lg:p-12">
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-navy-deep sm:text-4xl">Вход в систему</h1>
            <p className="mb-6 text-sm text-content-secondary sm:mb-8">Войдите в личный кабинет с учебной учётной записью.</p>

          {/* Error Message */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-md text-xs sm:text-sm text-military-red flex items-start gap-2.5 animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 text-military-red shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed font-medium">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login"
                className="block text-xs font-semibold uppercase tracking-wider text-content-secondary mb-1.5"
              >
                Логин
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-secondary">
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="login"
                  name="login"
                  type="text"
                  required
                  autoComplete="username"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Введите логин или табельный номер"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm text-content-primary bg-white border border-surface-border rounded-md placeholder:text-content-secondary/50 focus:border-military-blue focus:ring-1 focus:ring-military-blue transition-colors outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-content-secondary mb-1.5"
              >
                Пароль
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-content-secondary">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full pl-9 pr-10 py-2.5 text-sm text-content-primary bg-white border border-surface-border rounded-md placeholder:text-content-secondary/50 focus:border-military-blue focus:ring-1 focus:ring-military-blue transition-colors outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-content-secondary hover:text-content-primary focus:outline-none"
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={pending || auth.checking}
                className="portal-button portal-primary w-full disabled:opacity-60"
              >
                {pending ? 'Вход…' : 'Войти'} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="mt-4 border-t border-surface-border pt-3">
            <Link
              to="/cadet/guest"
              className="portal-button portal-secondary w-full"
            >
              Анонимный вход курсанта
            </Link>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
};
