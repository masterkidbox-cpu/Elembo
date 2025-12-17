import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 100 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* 
         Using currentColor for strokes and fills allows the parent 
         to determine if it's White (on dark bg) or Blue (on light bg).
      */}

      {/* Outer Dashed Arc */}
      <path
        d="M 20 120 A 80 80 0 0 1 180 120"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray="0 30" 
        strokeDashoffset="15"
      />
      
      {/* Middle Arc */}
      <path
        d="M 45 120 A 55 55 0 0 1 155 120"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* Inner Arc */}
      <path
        d="M 70 120 A 30 30 0 0 1 130 120"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* Truck Body */}
      <rect x="80" y="90" width="45" height="30" rx="4" fill="currentColor" />
      
      {/* Truck Cab */}
      <rect x="127" y="100" width="18" height="20" rx="4" fill="currentColor" />
      
      {/* Connector */}
      <rect x="120" y="110" width="10" height="8" fill="currentColor" />

      {/* Wheels */}
      <circle cx="95" cy="125" r="10" fill="currentColor" />
      <circle cx="135" cy="125" r="10" fill="currentColor" />
      
      {/* Speed Lines (Motion) */}
      <path d="M 65 100 H 50" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path d="M 65 112 H 55" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

    </svg>
  );
};

export default Logo;