import React from 'react';
import { SmartImage } from '../SmartImage';

interface RoyyceLogoProps {
  variant?: 'horizontal' | 'emblem';
  theme?: 'dark' | 'light';
  customUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function RoyyceShieldSvg({
  className = 'w-9 h-10',
  strokeColor = '#D6BD7C',
  accentColor = '#B89B54',
  fillColor = '#101113',
}: {
  className?: string;
  strokeColor?: string;
  accentColor?: string;
  fillColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer royal shield */}
      <path
        d="M8 8H56V34C56 50.8 44.2 61.4 32 66C19.8 61.4 8 50.8 8 34V8Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="2.4"
      />
      {/* Inner double-rule shield */}
      <path
        d="M14 14H50V33.5C50 46.8 40.6 55.2 32 59C23.4 55.2 14 46.8 14 33.5V14Z"
        stroke={accentColor}
        strokeWidth="1.25"
      />
      {/* 3-point royal crown */}
      <path
        d="M23.5 29L26 21.5L32 25.6L38 21.5L40.5 29H23.5Z"
        fill={strokeColor}
      />
      <circle cx="26" cy="20.5" r="1.2" fill={strokeColor} />
      <circle cx="32" cy="19.5" r="1.4" fill={strokeColor} />
      <circle cx="38" cy="20.5" r="1.2" fill={strokeColor} />
      {/* Scroll-arm sofa motif */}
      <path
        d="M20.5 39C20.5 36.8 22.4 35.6 24.1 36.8C25.2 37.6 25 39.4 23.6 40.1H40.4C39 39.4 38.8 37.6 39.9 36.8C41.6 35.6 43.5 36.8 43.5 39C43.5 41.8 41.3 43.4 38.6 43.4H25.4C22.7 43.4 20.5 41.8 20.5 39Z"
        fill={accentColor}
      />
      <path
        d="M25.2 43.4L23.4 47.4M38.8 43.4L40.6 47.4"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RoyyceLogo({
  variant = 'horizontal',
  theme = 'dark',
  customUrl,
  size = 'md',
}: RoyyceLogoProps) {
  if (customUrl) {
    return (
      <SmartImage
        src={customUrl}
        alt="ROYYCE FURNITURE"
        loading="eager"
        className="h-9 w-auto object-contain shrink-0"
      />
    );
  }

  const isDark = theme === 'dark';
  const shieldDims =
    size === 'sm' ? 'w-7 h-8' : size === 'lg' ? 'w-11 h-12' : 'w-8 h-9';

  if (variant === 'emblem') {
    return (
      <RoyyceShieldSvg
        className={shieldDims}
        strokeColor={isDark ? '#D6BD7C' : '#B89B54'}
        accentColor="#B89B54"
        fillColor={isDark ? '#101113' : '#151719'}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <RoyyceShieldSvg
        className={shieldDims}
        strokeColor={isDark ? '#D6BD7C' : '#B89B54'}
        accentColor="#B89B54"
        fillColor={isDark ? '#101113' : '#151719'}
      />
      <span
        className={`font-display font-semibold tracking-[0.14em] uppercase ${
          size === 'lg' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
        } ${isDark ? 'text-[#F2EEE5]' : 'text-[#151719]'}`}
      >
        ROYYCE{' '}
        <span className={isDark ? 'text-[#D6BD7C]' : 'text-[#B89B54]'}>
          FURNITURE
        </span>
      </span>
    </span>
  );
}
