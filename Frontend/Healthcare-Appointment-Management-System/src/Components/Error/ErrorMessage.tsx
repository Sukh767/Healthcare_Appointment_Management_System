
import React from 'react';
import './ErrorMessage.css';
import { Check, Ellipsis, Info, OctagonAlert, X } from 'lucide-react';

interface ErrorMessageProps {
  type: 'error' | 'loading' | 'success' | 'info' | 'warning';
  message: string;
  onDismiss?: () => void;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  type, 
  message, 
  onDismiss, 
  className = '' 
}) => {
  const iconMap = {
    error: <X/>,
    loading: <Ellipsis />,
    success: <Check />,
    info: <Info />,
    warning: <OctagonAlert />
  };

  return (
    <div className={`error-message error-message--${type} ${className}`}>
      <div className="error-message__content">
        <span className="error-message__icon">{iconMap[type]}</span>
        <span className="error-message__text">{message}</span>
      </div>
      {onDismiss && (
        <button 
          className="error-message__dismiss"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;