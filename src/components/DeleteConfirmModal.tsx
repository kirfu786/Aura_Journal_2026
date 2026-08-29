import React from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  theme?: 'light' | 'dark';
  isDeleting?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Untitled Reflection',
  theme = 'light',
  isDeleting = false,
}) => {
  if (!isOpen) return null;

  const isDark = theme === 'dark';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 p-4 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-md rounded-3xl p-6 shadow-2xl border transition-all ${
          isDark
            ? 'bg-stone-900 border-stone-800 text-stone-100'
            : 'bg-white border-stone-200 text-stone-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 rounded-xl p-2 transition cursor-pointer ${
            isDark
              ? 'text-stone-400 hover:text-stone-100 hover:bg-stone-800'
              : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
          }`}
          title="Cancel"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Warning Icon */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 border border-rose-500/25">
            <Trash2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-serif-heading font-bold">
              Delete Reflection?
            </h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
              This action cannot be undone.
            </p>
          </div>
        </div>

        {/* Details snippet */}
        <div className={`rounded-2xl p-3.5 mb-6 text-xs border ${
          isDark ? 'bg-stone-950/60 border-stone-800 text-stone-300' : 'bg-stone-50 border-stone-200 text-stone-700'
        }`}>
          <div className="font-semibold text-amber-500 mb-1 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Target Memory</span>
          </div>
          <p className="font-medium truncate font-serif-heading">
            "{title || 'Untitled Reflection'}"
          </p>
          <p className="mt-1 text-[11px] text-stone-400">
            This reflection will be permanently removed from your private cloud vault.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold border transition cursor-pointer ${
              isDark
                ? 'border-stone-750 bg-stone-800 text-stone-300 hover:bg-stone-750 hover:text-stone-100'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-rose-500 active:scale-95 transition cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isDeleting ? 'Deleting...' : 'Yes, Delete Reflection'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
