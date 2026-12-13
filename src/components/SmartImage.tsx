import React, { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../lib/mediaUpload';
import { RoyyceShieldSvg } from './brand/RoyyceLogo';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  fallbackLabel,
}: SmartImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    src && !src.startsWith('media://') ? src : ''
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (!src) {
      setResolvedSrc('');
      return;
    }

    if (!src.startsWith('media://')) {
      setResolvedSrc(src);
      return;
    }

    void resolveMediaUrl(src).then((dataUrl) => {
      if (!active) return;
      if (dataUrl) {
        setResolvedSrc(dataUrl);
      } else {
        setFailed(true);
      }
    });

    return () => {
      active = false;
    };
  }, [src]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#151719] via-[#1E2024] to-[#101113] text-[#D6BD7C] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <RoyyceShieldSvg className="w-10 h-11 opacity-80 mb-2" />
        <span className="font-display text-xs tracking-[0.18em] uppercase text-[#F2EEE5]/75">
          {fallbackLabel || 'Royyce Furniture'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
