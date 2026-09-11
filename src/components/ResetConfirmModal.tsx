import React from 'react';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-[#262626] rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-zinc-800 text-center text-zinc-100">
        <div className="w-14 h-14 bg-rose-950/40 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-800">
          <span className="text-2xl">⚠️</span>
        </div>
        <h2 className="text-xl font-extrabold mb-2 text-zinc-100">Clear all data?</h2>
        <p className="mb-6 font-semibold text-zinc-400 text-xs leading-relaxed">
          This will permanently delete all your custom tests and history. This action cannot be undone.
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="w-full py-2.5 bg-[#ff375f] hover:bg-[#e02d53] text-white font-extrabold rounded-xl shadow-xs transition-colors cursor-pointer text-xs"
          >
            Yes, Clear Everything
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors cursor-pointer text-xs"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
