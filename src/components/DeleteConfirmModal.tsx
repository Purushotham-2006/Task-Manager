import { AlertOctagon, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  taskTitle: string;
}

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, taskTitle }: DeleteConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Dialog Panel with subtle entrance shake */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, x: [0, -5, 5, -5, 5, 0] }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{
              type: "spring",
              duration: 0.4,
              bounce: 0.1,
              x: { duration: 0.3, ease: "easeInOut" } // shake effect
            }}
            className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 shadow-2xl p-6 text-center"
          >
            {/* Warning Icon Banner */}
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-405 border border-rose-100 dark:border-rose-900/30 mb-4 animate-bounce">
              <AlertOctagon className="w-7 h-7" />
            </div>

            {/* Typography */}
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Delete task?
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed px-2">
              Are you sure you want to delete <span className="font-semibold text-slate-700 dark:text-slate-200">"{taskTitle}"</span>? This action is permanent and cannot be undone.
            </p>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-450 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await onConfirm();
                  onClose();
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-650 dark:bg-rose-600 hover:bg-rose-700 dark:hover:bg-rose-500 text-white text-sm font-semibold shadow-lg shadow-rose-200 dark:shadow-none flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Yes, Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
