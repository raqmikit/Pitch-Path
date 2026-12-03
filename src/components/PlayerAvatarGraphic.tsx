import React, { useMemo } from 'react';
import { SquadPlayer } from '../types/career';
import { derivePlayerAppearance } from '../game/engine3d/playerAppearance';

const SKIN_TONES = ['#F3C9A8', '#E5B28B', '#D09568', '#A86D45', '#734427', '#F6D7BC'];
const HAIR_COLORS = ['#18181B', '#2E1E12', '#4E3422', '#7C5428', '#B88B4A', '#1F2937'];

interface PlayerAvatarGraphicProps {
  player: Pick<SquadPlayer, 'id' | 'name' | 'shirtNumber' | 'role'>;
  primaryColor?: string;
  secondaryColor?: string;
  size?: number;
}

export const PlayerAvatarGraphic: React.FC<PlayerAvatarGraphicProps> = ({
  player,
  primaryColor = '#10B981',
  secondaryColor = '#064E3B',
  size = 68,
}) => {
  const visual = useMemo(() => {
    const appearance = derivePlayerAppearance(
      player.id,
      player.name,
      player.shirtNumber,
      player.role
    );
    const skin = SKIN_TONES[appearance.seed % SKIN_TONES.length];
    const hair = HAIR_COLORS[(appearance.seed >>> 5) % HAIR_COLORS.length];
    const kitBg = player.role === 'GK' ? '#FACC15' : primaryColor;
    const kitAccent = player.role === 'GK' ? '#0F172A' : secondaryColor;
    return { appearance, skin, hair, kitBg, kitAccent };
  }, [player.id, player.name, player.shirtNumber, player.role, primaryColor, secondaryColor]);

  const { appearance, skin, hair, kitBg, kitAccent } = visual;

  return (
    <div
      className="relative shrink-0 rounded-xl overflow-hidden border border-emerald-400/30 bg-gradient-to-b from-[#13261E] to-[#09120E] shadow-lg"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" className="w-full h-full">
        {/* Subtle stadium spotlight glow */}
        <defs>
          <radialGradient id={`glow-${player.id}`} cx="50%" cy="28%" r="65%">
            <stop offset="0%" stopColor={kitBg} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#08110D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="80" height="80" fill={`url(#glow-${player.id})`} />

        {/* Athletic Jersey Shoulders & V-Collar */}
        <path
          d="M11 80 C13 61 23 55 32 53 L48 53 C57 55 67 61 69 80 Z"
          fill={kitBg}
        />
        {/* Club Stripe / Trim Accents */}
        <path
          d="M27 54 L33 80 L25 80 L20 58 Z M53 54 L47 80 L55 80 L60 58 Z"
          fill={kitAccent}
          opacity="0.45"
        />
        {/* V-Neck Collar */}
        <path d="M32 53 L40 62 L48 53 L45 52 L40 57 L35 52 Z" fill={kitAccent} />

        {/* Neck */}
        <rect x="35" y="44" width="10" height="12" rx="4" fill={skin} />
        <path d="M35 49 Q40 53 45 49 L45 53 L35 53 Z" fill="rgba(0,0,0,0.18)" />

        {/* Ears */}
        <ellipse cx="25.5" cy="34" rx="2.6" ry="4.2" fill={skin} />
        <ellipse cx="54.5" cy="34" rx="2.6" ry="4.2" fill={skin} />

        {/* Sculpted Head */}
        <ellipse cx="40" cy="33" rx="14.5" ry="16.5" fill={skin} />

        {/* Hairstyle Variations */}
        {appearance.hairStyle === 'afro' && (
          <path
            d="M21 31 C19 16 28 9 40 9 C52 9 61 16 59 31 C56 24 51 21 40 21 C29 21 24 24 21 31 Z"
            fill={hair}
          />
        )}
        {appearance.hairStyle === 'quiff' && (
          <path
            d="M25 30 C24 18 31 11 42 11 C50 11 56 17 55 30 C52 23 47 21 39 21 C32 21 28 24 25 30 Z"
            fill={hair}
          />
        )}
        {appearance.hairStyle === 'bun' && (
          <>
            <circle cx="40" cy="11" r="5.5" fill={hair} />
            <path
              d="M25 30 C25 18 32 14 40 14 C48 14 55 18 55 30 C52 24 47 22 40 22 C33 22 28 24 25 30 Z"
              fill={hair}
            />
          </>
        )}
        {(appearance.hairStyle === 'fade' ||
          appearance.hairStyle === 'sidepart' ||
          appearance.hairStyle === 'buzz') && (
          <path
            d="M25.5 29 C26 18 32 14 40 14 C48 14 54 18 54.5 29 C51 23 46 22 40 22 C34 22 29 23 25.5 29 Z"
            fill={hair}
          />
        )}

        {/* Optional Athletic Headband */}
        {appearance.hasHeadband && (
          <path
            d="M25.5 25 Q40 22 54.5 25 L54.5 28 Q40 25 25.5 28 Z"
            fill={kitAccent}
          />
        )}

        {/* Eyebrows & Expressive Eyes */}
        <path
          d="M31 30.5 Q34 29 37 30.5 M43 30.5 Q46 29 49 30.5"
          stroke={hair}
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cx="34.2" cy="34" rx="2.4" ry="1.5" fill="#F8FAFC" />
        <ellipse cx="45.8" cy="34" rx="2.4" ry="1.5" fill="#F8FAFC" />
        <circle cx="34.3" cy="34" r="1.2" fill="#18181B" />
        <circle cx="45.7" cy="34" r="1.2" fill="#18181B" />
        <circle cx="33.9" cy="33.6" r="0.45" fill="#FFFFFF" />
        <circle cx="45.3" cy="33.6" r="0.45" fill="#FFFFFF" />

        {/* Nose Contour */}
        <path
          d="M40 34 L39 39 L41.5 39"
          stroke="rgba(0,0,0,0.22)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Facial Hair */}
        {appearance.facialHair === 'short_beard' && (
          <path
            d="M27.5 38 C28.5 47 34 50 40 50 C46 50 51.5 47 52.5 38 C50 42 46 44 40 44 C34 44 30 42 27.5 38 Z"
            fill={hair}
            opacity="0.72"
          />
        )}
        {appearance.facialHair === 'stubble' && (
          <path
            d="M28.5 39 C30 47 34.5 49.5 40 49.5 C45.5 49.5 50 47 51.5 39 Z"
            fill={hair}
            opacity="0.22"
          />
        )}
        {appearance.facialHair === 'goatee' && (
          <ellipse cx="40" cy="45.5" rx="4.5" ry="3.2" fill={hair} opacity="0.7" />
        )}

        {/* Mouth */}
        <path
          d="M36.5 42.5 Q40 44.2 43.5 42.5"
          stroke="rgba(95,40,35,0.72)"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>

      {/* Crisp Shirt Number Badge */}
      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#060C09]/85 border border-white/15 font-mono-tabular font-extrabold text-[10px] leading-none text-emerald-300">
        #{player.shirtNumber}
      </span>
    </div>
  );
};
