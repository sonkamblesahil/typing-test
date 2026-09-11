import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const iconSize = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-9 h-9' : 'w-7 h-7';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* Brand Icon Badge */}
      <div className={`relative ${iconSize} shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#2b2b2b] to-[#1a1a1a] border border-zinc-700 shadow-xs overflow-hidden group`}>
        {/* Glowing backdrop hint */}
        <div className="absolute inset-0 bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors" />
        
        {/* Custom SVG Icon combining LeetCode angular brackets & lightning typing cursor */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-4/5 h-4/5 relative z-10"
        >
          {/* Left Angle Bracket */}
          <path
            d="M9 7L4.5 12L9 17"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right Angle Bracket */}
          <path
            d="M15 7L19.5 12L15 17"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Speed Center Prompt Slash / Bolt */}
          <path
            d="M13.5 5.5L10.5 18.5"
            stroke="#ffa116"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex items-center tracking-tight leading-none font-bold">
          <span className={`text-zinc-100 font-extrabold ${textSize}`}>Typing</span>
          <span className={`text-[#ffa116] font-extrabold ${textSize}`}>Code</span>
          <span className="ml-1 text-[9px] font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded uppercase tracking-wider hidden sm:inline-block">
            Speed
          </span>
        </div>
      )}
    </div>
  );
};
