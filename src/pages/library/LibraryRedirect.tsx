import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LIBRARY_LINK } from '../../services/libraryLink';

export function LibraryRedirect() {
  const { search } = useLocation();
  const destination = LIBRARY_LINK + search;

  useEffect(() => {
    window.location.replace(destination);
  }, [destination]);

  return <main className="mx-auto max-w-6xl px-4 py-8"><a href={destination} className="font-semibold text-military-blue underline">Перейти в библиотеку</a></main>;
}
