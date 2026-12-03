import React from 'react';
import { Club, WorldClub } from '../types/career';

type CrestClub = Pick<Club | WorldClub, 'id' | 'shortName' | 'primaryColor' | 'secondaryColor' | 'accentColor'>;

interface ClubCrestProps {
  club: CrestClub;
  size?: number;
  className?: string;
}

const PATTERNS = ['stripes', 'sash', 'hoops', 'chevron', 'quarters'] as const;

function pickPattern(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) % 997;
  }
  return PATTERNS[h % PATTERNS.length];
}

export const ClubCrest: React.FC<ClubCrestProps> = ({ club, size = 40, className = '' }) => {
  const clipId = `crest-${club.id}-${size}`;
  const pattern = pickPattern(club.id);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 54"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M24 3 L43 10 V27 C43 39 34.5 47 24 51 C13.5 47 5 39 5 27 V10 L24 3 Z" />
        </clipPath>
      </defs>

      <path
        d="M24 1.5 L44.5 9 V27.5 C44.5 40 35.2 48.5 24 52.8 C12.8 48.5 3.5 40 3.5 27.5 V9 L24 1.5 Z"
        fill="#08100C"
      />

      <g clipPath={`url(#${clipId})`}>
        <rect x="4" y="2" width="40" height="50" fill={club.primaryColor} />

        {pattern === 'stripes' && (
          <>
            <rect x="13" y="2" width="6" height="50" fill={club.secondaryColor} />
            <rect x="25" y="2" width="6" height="50" fill={club.secondaryColor} />
            <rect x="37" y="2" width="6" height="50" fill={club.secondaryColor} />
          </>
        )}

        {pattern === 'sash' && (
          <path d="M-2 38 L38 -2 L50 10 L10 50 Z" fill={club.secondaryColor} />
        )}

        {pattern === 'hoops' && (
          <>
            <rect x="4" y="13" width="40" height="8" fill={club.secondaryColor} />
            <rect x="4" y="29" width="40" height="8" fill={club.secondaryColor} />
          </>
        )}

        {pattern === 'chevron' && (
          <path d="M4 18 L24 32 L44 18 V29 L24 43 L4 29 Z" fill={club.secondaryColor} />
        )}

        {pattern === 'quarters' && (
          <>
            <rect x="24" y="2" width="20" height="24" fill={club.secondaryColor} />
            <rect x="4" y="26" width="20" height="26" fill={club.secondaryColor} />
          </>
        )}

        <path
          d="M5 10 L24 3 L43 10 V18 C32 14 16 14 5 18 Z"
          fill="rgba(255,255,255,0.18)"
        />
      </g>

      <path
        d="M24 3 L43 10 V27 C43 39 34.5 47 24 51 C13.5 47 5 39 5 27 V10 L24 3 Z"
        stroke={club.accentColor}
        strokeWidth="1.8"
      />

      <rect x="8" y="20" width="32" height="14" rx="2" fill="rgba(8, 16, 12, 0.86)" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fill="#F8FAFC"
        fontSize="8.8"
        fontWeight="800"
        fontFamily="Barlow Condensed, sans-serif"
        letterSpacing="0.05em"
      >
        {club.shortName.slice(0, 4)}
      </text>
    </svg>
  );
};
