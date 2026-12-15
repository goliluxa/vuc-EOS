import { apiRequest } from './api';

export interface LibraryBook {
  id: number;
  title: string;
  author: string | null;
  category_id: number | null;
  category_name: string | null;
  description: string | null;
  year: number | null;
  code: string | null;
  file_type: string | null;
}

export type LibraryBookCard = LibraryBook & { open_url: string };
export type LibraryCategory = { id: number; slug: string; name: string };
export type LibraryResults = { books: LibraryBook[]; pagination: { page: number; total: number; totalPages: number } };
export type BookUpdate = Pick<LibraryBook, 'title' | 'category_id' | 'year'> & {
  author: string; description: string; code: string;
};

export const libraryService = {
  list(filters: { q: string; category: string; page: string }, signal: AbortSignal) {
    return apiRequest<LibraryResults>(`/library/books?${new URLSearchParams(filters)}`, { signal });
  },
  categories(signal: AbortSignal) {
    return apiRequest<LibraryCategory[]>('/library/categories', { signal });
  },
  book(id: number, signal: AbortSignal) {
    return apiRequest<LibraryBookCard>(`/library/books/${id}`, { signal });
  },
  session(signal: AbortSignal) {
    return apiRequest<void>('/library/session', { signal });
  },
  connect(login: string, password: string) {
    return apiRequest<void>('/library/session', { method: 'POST', body: JSON.stringify({ login, password }) });
  },
  disconnect() {
    return apiRequest<void>('/library/session', { method: 'DELETE' });
  },
  updateBook(id: number, data: BookUpdate) {
    return apiRequest<LibraryBookCard>(`/library/books/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  },
};
