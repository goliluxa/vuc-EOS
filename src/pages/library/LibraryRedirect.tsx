import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LIBRARY_LINK } from '../../services/libraryLink';

export function LibraryRedirect() {
  const { search } = useLocation();
  const destination = LIBRARY_LINK + search;

  useEffect(() => {
    window.location.replace(destination);
  }, [destination]);

  return <main className="site-container py-8"><a href={destination} className="portal-button portal-primary">Перейти в библиотеку</a></main>;
}
