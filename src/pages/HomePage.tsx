import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ExternalLink, Globe, Send, Users } from 'lucide-react';
import { LIBRARY_LINK } from '../services/libraryLink';

const resources = [
  { title: 'Официальный сайт ВУЦ', url: 'https://vuc.chuvsu.ru/', icon: Globe },
  { title: 'ВКонтакте', url: 'https://vk.com/club228363763', icon: Users },
  { title: 'Telegram', url: 'https://t.me/mtc_at_csu', icon: Send },
];

const tile = 'flex h-full min-h-14 items-center gap-2 rounded-xl border border-surface-border bg-white/95 px-3 py-2 text-sm font-semibold text-navy-deep shadow-sm transition-colors hover:border-military-blue/40 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-military-blue sm:gap-3 sm:px-4';

export function HomePage() {
  return (
    <main className="relative isolate flex min-h-screen items-center bg-surface-bg py-8 text-content-primary sm:py-14">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-cover bg-center bg-[url('/images/vuc-building.jpg')]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-surface-bg via-surface-bg/95 to-surface-bg/70" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:gap-14 lg:px-8">
        <div>
          <h1 className="max-w-5xl text-balance break-words text-[clamp(1.5rem,4.4vw,4rem)] font-black uppercase leading-[1.05] tracking-tight text-navy-deep">
            Информационная<br className="hidden sm:block" /> образовательная система
          </h1>
          <div className="my-4 h-1 w-24 rounded-full bg-gradient-to-r from-military-red via-military-blue to-navy-brand" aria-hidden="true" />
          <p className="mb-6 max-w-xl text-base leading-relaxed text-content-secondary sm:mb-8 sm:text-lg">
            Военный учебный центр Чувашского государственного университета
          </p>
          <Link to="/login" className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-military-red px-5 font-semibold text-white shadow-sm transition-colors hover:bg-military-redHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-military-red">
            Войти в систему <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <nav aria-labelledby="resources-heading">
          <h2 id="resources-heading" className="mb-2.5 text-sm font-bold text-navy-deep">Ресурсы ВУЦ</h2>
          <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <li className="min-w-0">
              <Link to={LIBRARY_LINK} reloadDocument className={tile}>
                <BookOpen className="h-4 w-4 shrink-0 text-military-blue" aria-hidden="true" />
                <span className="min-w-0 break-words">Электронная библиотека</span>
                <ArrowRight className="ml-auto hidden h-4 w-4 shrink-0 text-military-blue sm:block" aria-hidden="true" />
              </Link>
            </li>
            {resources.map(({ title, url, icon: Icon }) => (
              <li key={title} className="min-w-0">
                <a href={url} className={tile}>
                  <Icon className="h-4 w-4 shrink-0 text-military-blue" aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words">{title}</span>
                  <ExternalLink className="hidden h-3.5 w-3.5 shrink-0 text-content-secondary sm:block" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
