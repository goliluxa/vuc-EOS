import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Globe, Send, Users } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

const resources = [
  { title: 'Официальный сайт ВУЦ', url: 'https://vuc.chuvsu.ru/', icon: Globe },
  { title: 'ВКонтакте', url: 'https://vk.com/club228363763', icon: Users },
  { title: 'Telegram', url: 'https://t.me/mtc_at_csu', icon: Send },
];

export function HomePage() {
  return (
    <div className="min-h-screen bg-surface-bg">
      <header className="site-bar">
        <div className="site-container flex min-h-16 items-center justify-between gap-3">
          <BrandLogo />
          <a href="#resources" className="hidden min-h-11 items-center gap-2 text-sm font-semibold text-navy-brand hover:underline sm:inline-flex">Ресурсы ВУЦ <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </header>
      <main className="site-container grid gap-7 pb-10 pt-5 sm:gap-9 sm:pt-8 lg:pt-12">
        <section className="campus-hero shadow-subtle" aria-labelledby="home-title">
          <div className="portal-ink flex min-w-0 flex-col justify-center px-5 py-9 sm:px-8 lg:px-11 lg:py-[4.25rem] xl:px-14">
            <h1 id="home-title" className="campus-title break-words font-bold uppercase">
              Информационная<br /> образовательная<br /> <span className="text-[#dce8bb]">система</span>
            </h1>
            <p className="mb-6 mt-4 max-w-sm text-sm leading-relaxed text-slate-200 sm:mb-8 sm:mt-6 sm:text-base">
              Расписание занятий, дисциплины и учебные материалы Военного учебного центра ЧувГУ.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link to="/login" className="portal-button portal-accent border-transparent">
                Войти в систему <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/cadet/guest" className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-100 underline-offset-4 hover:underline">Гостевой доступ</Link>
            </div>
          </div>
          <div className="campus-image">
            <img src="/images/vuc-building.jpg" alt="Здание Военного учебного центра ЧувГУ" />
          </div>
        </section>
        <nav id="resources" aria-labelledby="resources-heading">
          <h2 id="resources-heading" className="mb-3 text-lg font-bold tracking-tight text-navy-deep">Ресурсы ВУЦ</h2>
          <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            <li className="min-w-0">
              <Link to="/library?from=home" className="resource-tile">
                <span className="portal-icon max-sm:h-8 max-sm:w-8"><BookOpen size={19} aria-hidden="true" /></span>
                <span className="min-w-0 break-words">Электронная библиотека</span>
                <ArrowRight className="ml-auto hidden h-4 w-4 shrink-0 text-military-blue sm:block" aria-hidden="true" />
              </Link>
            </li>
            {resources.map(({ title, url, icon: Icon }) => (
              <li key={title} className="min-w-0">
                <a href={url} className="resource-tile">
                  <span className="portal-icon max-sm:h-8 max-sm:w-8"><Icon size={19} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1 break-words">{title}</span>
                  <ArrowUpRight className="hidden h-4 w-4 shrink-0 text-content-secondary sm:block" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}
