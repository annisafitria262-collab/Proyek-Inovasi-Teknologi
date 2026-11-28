import React from 'react';
import type { DemoProfileId } from '../types/skincare';

interface DemoFaceIllustrationProps {
  profileId: DemoProfileId;
  compact?: boolean;
}

export const DemoFaceIllustration: React.FC<DemoFaceIllustrationProps> = ({
  profileId,
  compact = false,
}) => {
  const isKombinasi = profileId === 'kombinasi';
  const isBerminyak = profileId === 'berminyak';
  const isSensitif = profileId === 'sensitif';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-[#F5DCE4]/70 border border-[#EFE0E5] flex items-center justify-center ${
        compact ? 'aspect-[4/3]' : 'aspect-[4/3] sm:aspect-[16/11]'
      }`}
    >
      {/* Latar gradasi lembut */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.65) 0%, rgba(245,220,228,0.55) 65%, rgba(235,204,215,0.75) 100%)',
        }}
      />

      {/* Ilustrasi wajah editorial + penanda zona analisis */}
      <svg
        viewBox="0 0 280 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${compact ? 'w-36 h-36' : 'w-56 h-52 sm:w-64 sm:h-56'}`}
        role="img"
        aria-label={`Ilustrasi wajah demo untuk kulit ${profileId}`}
      >
        {/* Bingkai deteksi sudut (reticle) */}
        <path d="M72 48V34H86" stroke="#6B1337" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        <path d="M208 48V34H194" stroke="#6B1337" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        <path d="M72 178V192H86" stroke="#6B1337" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
        <path d="M208 178V192H194" stroke="#6B1337" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />

        {/* Lingkaran latar lembut */}
        <circle cx="140" cy="116" r="78" fill="#FDF7F8" fillOpacity="0.92" />

        {/* Bahu & leher */}
        <path
          d="M92 192C102 173 119 166 140 166C161 166 178 173 188 192"
          fill="#EBC4D0"
        />
        <rect x="128" y="148" width="24" height="24" rx="10" fill="#F3D6DF" />

        {/* Rambut belakang */}
        <path
          d="M93 110C93 74 112 52 140 52C168 52 187 74 187 110V136C187 148 178 156 168 156H112C102 156 93 148 93 136V110Z"
          fill="#5D1633"
        />

        {/* Kontur wajah */}
        <path
          d="M104 98C104 75 120 62 140 62C160 62 176 75 176 98V116C176 140 160 157 140 157C120 157 104 140 104 116V98Z"
          fill="#F9E5EB"
          stroke="#E8C6D2"
          strokeWidth="1.5"
        />

        {/* Poni rambut halus */}
        <path
          d="M103 95C108 72 124 62 142 62C159 62 173 72 177 95C167 83 153 77 139 77C124 77 112 83 103 95Z"
          fill="#5D1633"
        />

        {/* Zona deteksi dinamis berdasarkan profil demo */}
        {isKombinasi && (
          <g>
            {/* Highlight T-Zone */}
            <path
              d="M118 88H162C164 88 165 95 162 97H148V126C148 130 144 132 140 132C136 132 132 130 132 126V97H118C115 95 116 88 118 88Z"
              fill="#D48CA6"
              fillOpacity="0.28"
              stroke="#6B1337"
              strokeOpacity="0.4"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle cx="140" cy="144" r="6" fill="#D48CA6" fillOpacity="0.24" />
          </g>
        )}

        {isBerminyak && (
          <g>
            {/* Highlight Sebum luas */}
            <ellipse
              cx="140"
              cy="114"
              rx="28"
              ry="34"
              fill="#C77996"
              fillOpacity="0.22"
              stroke="#6B1337"
              strokeOpacity="0.38"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle cx="136" cy="92" r="2.2" fill="#6B1337" fillOpacity="0.45" />
            <circle cx="145" cy="118" r="2" fill="#6B1337" fillOpacity="0.45" />
            <circle cx="133" cy="121" r="2" fill="#6B1337" fillOpacity="0.45" />
          </g>
        )}

        {isSensitif && (
          <g>
            {/* Rona kemerahan pipi kanan & kiri */}
            <ellipse
              cx="119"
              cy="122"
              rx="12"
              ry="9"
              fill="#DC2626"
              fillOpacity="0.18"
              stroke="#B91C1C"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
              strokeWidth="1.1"
            />
            <ellipse
              cx="161"
              cy="122"
              rx="12"
              ry="9"
              fill="#DC2626"
              fillOpacity="0.18"
              stroke="#B91C1C"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
              strokeWidth="1.1"
            />
          </g>
        )}

        {/* Alis */}
        <path d="M118 100C122 97.5 127 97.5 131 99.5" stroke="#5D1633" strokeWidth="2" strokeLinecap="round" />
        <path d="M149 99.5C153 97.5 158 97.5 162 100" stroke="#5D1633" strokeWidth="2" strokeLinecap="round" />

        {/* Mata */}
        <circle cx="124.5" cy="108" r="3" fill="#4A0E26" />
        <circle cx="155.5" cy="108" r="3" fill="#4A0E26" />

        {/* Hidung halus */}
        <path d="M140 109V121C140 123 138 124 137 124" stroke="#B47C8F" strokeWidth="1.6" strokeLinecap="round" />

        {/* Senyum lembut */}
        <path d="M131 135C134.5 138.5 145.5 138.5 149 135" stroke="#6B1337" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {!compact && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-2 z-20">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-xs font-medium text-[#2B1720] border border-[#EFE0E5]">
            <span className="text-[#15803D]">✓</span> Cahaya cukup
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 text-xs font-medium text-[#2B1720] border border-[#EFE0E5]">
            <span className="text-[#15803D]">✓</span> Wajah terdeteksi
          </span>
        </div>
      )}
    </div>
  );
};
