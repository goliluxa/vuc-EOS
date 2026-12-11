import React, { useEffect } from 'react';
import { X, Download, FileText, Presentation } from 'lucide-react';
import { LessonMaterial } from '../../../types/cadet';

interface CadetMaterialPreviewModalProps {
  material: LessonMaterial | null;
  lessonTitle: string;
  onClose: () => void;
  onDownload: (material: LessonMaterial) => void;
}

export const CadetMaterialPreviewModal: React.FC<CadetMaterialPreviewModalProps> = ({
  material,
  lessonTitle,
  onClose,
  onDownload,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!material) return null;

  const isPresentation = material.type === 'presentation';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="material-preview-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy-deep/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-surface-border overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-surface-border flex items-center justify-between gap-3">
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
                className="text-sm sm:text-base font-bold text-navy-deep truncate"
              >
                {material.title}
              </h3>
              <p className="text-xs text-content-secondary truncate">{lessonTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-content-secondary hover:text-navy-deep hover:bg-slate-200/60 rounded-md transition-colors shrink-0"
            aria-label="Закрыть предпросмотр"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-5 text-sm text-content-secondary">
          <p>Тема: <span className="font-medium text-navy-deep">{lessonTitle}</span></p>
          <p className="break-all">Файл: <span className="font-medium text-navy-deep">{material.fileName}</span></p>
          <p>Формат: {material.format}{material.fileSize && ` · ${material.fileSize}`}</p>
          {!material.url && <p>К карточке пока не прикреплён файл или ссылка.</p>}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-surface-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-navy-deep hover:bg-slate-200/60 rounded-md transition-colors"
          >
            Закрыть
          </button>

          {material.url && (
            <button type="button" onClick={() => onDownload(material)} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-military-blue px-3 text-xs font-bold text-white">
              <Download className="h-4 w-4" aria-hidden="true" /> Открыть материал
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
