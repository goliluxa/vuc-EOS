import { useEffect, useRef } from 'react';
import { X, ExternalLink, FileText, Presentation } from 'lucide-react';
import { LessonMaterial } from '../../../types/cadet';
import { materialHref } from '../../../services/courseService';

interface CadetMaterialPreviewModalProps {
  material: LessonMaterial;
  lessonTitle: string;
  onClose: () => void;
}

export function CadetMaterialPreviewModal({
  material,
  lessonTitle,
  onClose,
}: CadetMaterialPreviewModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const close = () => {
    dialog.current?.close();
    onClose();
  };

  const href = materialHref(material.url);
  const isPresentation = material.type === 'presentation';

  return (
    <dialog
      ref={dialog}
      aria-labelledby="material-preview-title"
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-xl border border-surface-border bg-white p-0 shadow-2xl backdrop:bg-navy-deep/60 sm:w-[calc(100%-3rem)]"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="flex max-h-[90vh] flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-surface-border flex shrink-0 items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                isPresentation
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-military-blue'
              }`}
            >
              {isPresentation ? (
                <Presentation className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h3
                id="material-preview-title"
                className="line-clamp-3 text-sm sm:text-base font-bold text-navy-deep [overflow-wrap:anywhere]"
              >
                {material.title}
              </h3>
              <p className="text-xs text-content-secondary truncate">{lessonTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-content-secondary transition-colors hover:bg-slate-200/60 hover:text-navy-deep"
            aria-label="Закрыть сведения о файле"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 space-y-3 overflow-y-auto p-5 text-sm text-content-secondary">
          <p>Тема: <span className="font-medium text-navy-deep">{lessonTitle}</span></p>
          <p className="break-all">Файл: <span className="font-medium text-navy-deep">{material.fileName}</span></p>
          <p>Формат: {material.format}{material.fileSize && ` · ${material.fileSize}`}</p>
          {!href && <p>{material.url ? 'Ссылка недоступна.' : 'К карточке пока не прикреплён файл или ссылка.'}</p>}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-surface-border flex shrink-0 flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={close}
            className="min-h-11 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-navy-deep hover:bg-slate-200/60 rounded-md transition-colors"
          >
            Закрыть
          </button>

          {href && (
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Открыть материал «${material.title}» в новой вкладке`} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-military-blue px-3 text-xs font-bold text-white">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Открыть материал
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
