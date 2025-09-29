import React, { useState, useEffect } from 'react';
import { IconAlertTriangle } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
}) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const { t } = useAppContext();

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
    } else {
      // When isOpen becomes false, start the closing animation.
      // The component will unmount after the animation completes.
      const timer = setTimeout(() => {
        setIsRendered(false);
      }, 300); // Must match animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isRendered) {
    return null;
  }

  const iconColor = variant === 'danger' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400';
  const iconBgColor = variant === 'danger' ? 'bg-rose-100 dark:bg-rose-900/50' : 'bg-amber-100 dark:bg-amber-900/50';
  const confirmButtonColor = variant === 'danger' 
    ? 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 focus:ring-rose-500' 
    : 'bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 focus:ring-amber-500';

  const animationClass = isOpen ? 'animate-fade-in-up' : 'animate-fade-out-down';

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
      onClick={onClose}
      aria-modal="true" 
      role="dialog"
    >
      <div 
        className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4 transform ${animationClass}`}
        onClick={(e) => e.stopPropagation()} // Prevent modal closing when clicking inside it
      >
        <div className="flex items-start">
          <div className={`flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${iconBgColor} sm:mx-0 sm:h-10 sm:w-10`}>
            <IconAlertTriangle className={`h-6 w-6 ${iconColor}`} />
          </div>
          <div className="ml-4 text-left">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white" id="modal-title">
              {title}
            </h3>
            <div className="mt-2">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {message}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 sm:mt-8 sm:flex sm:flex-row-reverse gap-3">
          <button
            type="button"
            className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white ${confirmButtonColor} focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800 sm:w-auto sm:text-sm`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 dark:border-slate-700 shadow-sm px-4 py-2 bg-white dark:bg-slate-800 text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm"
            onClick={onClose}
          >
            {t.cancel}
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes fade-out-down {
          from { opacity: 1; transform: translateY(0) scale(1); }
          to { opacity: 0; transform: translateY(20px) scale(0.95); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
        .animate-fade-out-down {
          animation: fade-out-down 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ConfirmationModal;
