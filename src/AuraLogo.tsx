import React from 'react';
import './AuraLogo.css';

export interface AuraLogoProps {
  /** Size of the logo (e.g., '40px', '2.5rem') */
  size?: string | number;
  /** Additional CSS classes for custom positioning */
  className?: string;
}

export const AuraLogo: React.FC<AuraLogoProps> = ({ size = '40px', className = '' }) => {
  return (
    <div 
      className={`aura-logo-card ${className}`} 
      style={{ width: size, height: size }}
    >
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="aura-logo-svg"
      >
        <defs>
          <linearGradient id="leftLegGrad" x1="0%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
          <linearGradient id="rightLegGrad" x1="50%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
        </defs>

        {/* Left Leg of 'A' */}
        <path 
          d="M31 74 L48 28 C49 25, 51 25, 52 28" 
          stroke="url(#leftLegGrad)" 
          strokeWidth="7.5" 
          strokeLinecap="round" 
        />
        
        {/* Right Leg of 'A' */}
        <path 
          d="M69 74 L52 28" 
          stroke="url(#rightLegGrad)" 
          strokeWidth="7.5" 
          strokeLinecap="round" 
        />

        {/* Crossbar background track */}
        <rect x="36" y="50" width="28" height="4" rx="2" fill="#e9d5ff" opacity="0.6" />
        
        {/* Animated Crossbar progress indicator */}
        <rect x="36" y="50" width="13" height="4" rx="2" fill="#ffffff" className="aura-progress-bar" />
      </svg>
    </div>
  );
};

export default AuraLogo;