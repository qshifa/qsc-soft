import React, { useEffect, useState } from 'react';
import { IconCheckCircle, IconAlertTriangle, IconX } from './Icons';

export type ToastType = 'success' | 'error' | 'warning';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsClosing(true);
      // Set another timeout to allow the fade-out animation to complete
      const closeTimer = setTimeout(onClose, 500);
      return () => clearTimeout(closeTimer);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [onClose]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 500);
  };

  const bgColor = type === 'success' ? 'bg-emerald-500' : type === 'warning' ? 'bg-amber-500' : 'bg-rose-500';
  const Icon = type === 'success' ? IconCheckCircle : IconAlertTriangle;
  const animationClass = isClosing ? 'animate-toast-out' : 'animate-toast-in';

  return (
    <div 
      className={`fixed top-5 right-5 z-50 flex items-center w-full max-w-xs p-4 text-white ${bgColor} rounded-lg shadow-lg transform transition-all duration-300 ${animationClass}`}
      role="alert"
    >
      <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 text-white">
        <Icon className="w-6 h-6" />
        <span className="sr-only">{type === 'success' ? 'Success' : type === 'warning' ? 'Warning' : 'Error'} icon</span>
      </div>
      <div className="ml-3 text-sm font-medium">{message}</div>
      <button 
        type="button" 
        className="ml-auto -mx-1.5 -my-1.5 p-1.5 inline-flex h-8 w-8 rounded-lg hover:bg-white/20 focus:ring-2 focus:ring-white" 
        onClick={handleClose} 
        aria-label="Close"
      >
        <span className="sr-only">Close</span>
        <IconX className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Toast;