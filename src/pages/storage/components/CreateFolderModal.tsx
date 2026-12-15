import React, { useState, useEffect, useRef } from 'react';
import { FolderPlus, X, AlertCircle } from 'lucide-react';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (folderName: string) => Promise<void> | void;
}

const FORBIDDEN_CHARS_REGEX = /[/\\:*?"<>|]/;

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [folderName, setFolderName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      setFolderName('');
      setError(null);
      if (!dialog.open) dialog.showModal();
      inputRef.current?.focus();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const trimmed = folderName.trim();

    if (!trimmed) {
      setError('Название папки не может быть пустым');
      return;
    }

    if (FORBIDDEN_CHARS_REGEX.test(trimmed)) {
      setError('Название содержит недопустимые символы (/ \\ : * ? " < > |)');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onCreate(trimmed);
      onClose();
    } catch {
      setError('Не удалось создать папку. Попробуйте еще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-folder-title"
      className="w-[calc(100%-2rem)] max-w-md rounded-xl border border-surface-border bg-white p-0 shadow-xl backdrop:bg-navy-deep/50"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
    >
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <FolderPlus className="w-4 h-4" />
            </div>
            <h3 id="create-folder-title" className="text-sm font-bold text-navy-deep">Создать новую папку</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="grid min-h-11 min-w-11 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="folder-name" className="mb-1.5 block text-sm font-semibold text-content-secondary">
              Название папки
            </label>
            <input
              ref={inputRef}
              id="folder-name"
              type="text"
              value={folderName}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'folder-name-error' : undefined}
              onChange={(e) => {
                setFolderName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Например, Учебные материалы"
              className="min-h-11 w-full rounded-lg border border-surface-border px-3 text-sm text-navy-deep"
            />
            {error && (
              <div id="folder-name-error" role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-military-red">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="portal-button portal-secondary"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !folderName.trim()}
              className="portal-button portal-primary disabled:opacity-50"
            >
              {isSubmitting ? 'Создание...' : 'Создать папку'}
            </button>
          </div>
        </form>
    </dialog>
  );
};
