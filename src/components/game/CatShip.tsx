import React from 'react';

type CatShipProps = {
  isThrusting?: boolean;
};

export const CatShip = ({ isThrusting = false }: CatShipProps) => (
  <svg
    width="50"
    height="60"
    viewBox="0 0 50 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="drop-shadow-[0_0_8px_hsl(var(--primary))]"
  >
    {/* Main body */}
    <path d="M25 0 L45 35 L35 50 L15 50 L5 35 Z" fill="#B0C4DE" />
    <path d="M25 5 L40 35 L33 47 L17 47 L10 35 Z" fill="#778899" />
    
    {/* Cockpit */}
    <circle cx="25" cy="25" r="10" fill="hsl(var(--primary))" stroke="#FFFFFF" strokeWidth="1.5" />
    
    {/* Cat Ears */}
    <path d="M10 20 L5 10 L18 18" fill="#778899" />
    <path d="M40 20 L45 10 L32 18" fill="#778899" />
    
    {/* Whiskers */}
    <line x1="12" y1="28" x2="5" y2="28" stroke="white" strokeWidth="1" />
    <line x1="13" y1="32" x2="6" y2="34" stroke="white" strokeWidth="1" />
    <line x1="38" y1="28" x2="45" y2="28" stroke="white" strokeWidth="1" />
    <line x1="37" y1="32" x2="44" y2="34" stroke="white" strokeWidth="1" />
    
    {/* Thrusters */}
    <rect x="15" y="50" width="8" height="10" fill="#444" />
    <rect x="27" y="50" width="8" height="10" fill="#444" />
    
    {isThrusting && (
      <>
        <path d="M16 60 Q 19 65 22 60" fill="hsl(var(--accent))" />
        <path d="M28 60 Q 31 65 34 60" fill="hsl(var(--accent))" />
      </>
    )}
  </svg>
);
