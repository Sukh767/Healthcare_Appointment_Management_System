import React from 'react';
import './Loader.css';

interface LoaderProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ 
  size = 'medium', 
  text = 'Loading...',
  className = '' 
}) => {
  return (
    <div className={`loader-container ${className}`}>
      <div className={`loader loader--${size}`}>
        <div className="loader__spinner">
          <div className="loader__circle loader__circle--1"></div>
          <div className="loader__circle loader__circle--2"></div>
          <div className="loader__circle loader__circle--3"></div>
          <div className="loader__circle loader__circle--4"></div>
        </div>
        {text && <p className="loader__text">{text}</p>}
      </div>
    </div>
  );
};

export default Loader;