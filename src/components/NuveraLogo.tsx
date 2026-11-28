import React from 'react';

/**
 * KONFIGURASI GANTI LOGO LEWAT KODE:
 * Jika kamu sudah memiliki file logo PNG sendiri (misal di /public/logo-nuvera.png),
 * cukup ubah nilai DEFAULT_LOGO_PNG_URL di bawah ini menjadi "/logo-nuvera.png".
 */
export const DEFAULT_LOGO_PNG_URL: string | null = '/logo-nuvera.png';

interface NuveraLogoProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export const NuveraLogo: React.FC<NuveraLogoProps> = ({
  customLogoUrl = null,
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const effectiveSrc = customLogoUrl ?? DEFAULT_LOGO_PNG_URL;

  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-14 w-14',
  };

  const textSizes = {
    sm: 'text-lg tracking-[0.14em]',
    md: 'text-xl tracking-[0.16em]',
    lg: 'text-3xl tracking-[0.18em]',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {effectiveSrc ? (
        <img
          src={effectiveSrc}
          alt="Logo NUVÉRA"
          referrerPolicy="no-referrer"
          className={`${iconSizes[size]} object-contain rounded-md`}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${iconSizes[size]} shrink-0`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="nuveraBurgundyMain" x1="8" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8C234E" />
              <stop offset="55%" stopColor="#6B1337" />
              <stop offset="100%" stopColor="#4A0B24" />
            </linearGradient>
            <linearGradient id="nuveraLeafLight" x1="34" y1="10" x2="52" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C46D8E" />
              <stop offset="45%" stopColor="#8A244D" />
              <stop offset="100%" stopColor="#5D1030" />
            </linearGradient>
            <linearGradient id="nuveraLeafLower" x1="36" y1="32" x2="54" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B85C7F" />
              <stop offset="100%" stopColor="#6B1337" />
            </linearGradient>
          </defs>

          {/* Huruf N kaligrafi */}
          <path
            d="M10 21C14 14 21 15 24 22L36 47C37.5 50 40 52 43 52C38.5 53 33.5 51 30.5 46L19.5 24.5C18.5 22.5 16.5 22 15 24V46C15 48.5 16.2 50 18.5 50.5V51.5H10V50.5C11.8 50 12.6 48.5 12.6 46V24.5C12.6 22 11.4 21 10 21Z"
            fill="url(#nuveraBurgundyMain)"
          />

          {/* Daun atas kanan */}
          <path
            d="M34 33C33 21 39 12 48.5 9.5C49 18 45 26.5 36.5 33.5C35.5 34.3 34.2 34 34 33Z"
            fill="url(#nuveraLeafLight)"
          />
          <path
            d="M36 32C40.5 25 44.5 18 47.5 11.5"
            stroke="#FDF7F8"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Daun bawah kanan */}
          <path
            d="M35.5 35.5C43 34.5 50 38.5 53.5 47.5C45.5 48.5 38.5 44.5 34.5 37.2C34 36.3 34.6 35.6 35.5 35.5Z"
            fill="url(#nuveraLeafLower)"
          />
          <path
            d="M36.5 37C41.5 39.5 46.5 42.5 51 46"
            stroke="#FDF7F8"
            strokeOpacity="0.4"
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Bintang 4 sudut kecil */}
          <path
            d="M54.5 22.5L56 27.2L60.5 28.5L56 29.8L54.5 34.5L53 29.8L48.5 28.5L53 27.2L54.5 22.5Z"
            fill="#6B1337"
          />
        </svg>
      )}
      {showWordmark && (
        <span className={`font-serif font-semibold text-[#6B1337] leading-none ${textSizes[size]}`}>
          NUVÉRA
        </span>
      )}
    </span>
  );
};
