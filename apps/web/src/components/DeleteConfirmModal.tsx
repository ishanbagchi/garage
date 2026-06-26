'use client';

interface DeleteConfirmModalProps {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export function DeleteConfirmModal({ title, description, onConfirm, onClose }: DeleteConfirmModalProps) {
  async function handleConfirm() {
    await onConfirm();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-tarmac/60 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-[10px] border border-chrome-silver/40 w-full max-w-sm p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-tarmac tracking-tight mb-1">{title}</h2>
          <p className="font-body text-chrome-silver text-sm">{description}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-chrome-silver text-tarmac font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-workshop-ash transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 bg-brake-rust text-white font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-[#9a3628] transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
