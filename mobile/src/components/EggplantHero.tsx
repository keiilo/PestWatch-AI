import React from 'react';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { translate } from '@/i18n/LanguageContext';

type Props = {
  width?: number;
};

// Flat na illustration ng magsasakang may hawak na talong.
// Gawa sa SVG kaya malinaw kahit palakihin at walang kailangang image file.
export function EggplantHero({ width = 168 }: Props) {
  const height = Math.round((width * 220) / 260);

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 260 220"
      accessibilityRole="image"
      accessibilityLabel={translate('home.heroAlt')}
    >
      <Defs>
        <LinearGradient id="eggBody" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7C4FA3" />
          <Stop offset="1" stopColor="#4A2A6B" />
        </LinearGradient>
      </Defs>

      {/* Lupa at maliliit na dahon */}
      <Ellipse cx="130" cy="204" rx="94" ry="14" fill="#D8C6B2" opacity={0.55} />
      <Path d="M52 204 C42 194 44 182 56 178 C60 188 60 198 52 204 Z" fill="#5E9A6A" />
      <Path d="M206 204 C216 194 214 182 202 178 C198 188 198 198 206 204 Z" fill="#6FAE7B" />

      {/* Katawan ng magsasaka */}
      <Path d="M56 204 C54 174 66 158 96 156 C126 158 138 174 136 204 Z" fill="#1F4E3A" />
      <Path
        d="M86 158 L96 170 L106 158"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.35}
        strokeWidth={3}
        strokeLinecap="round"
      />

      {/* Ulo at sombrero */}
      <Circle cx="96" cy="130" r="18" fill="#E9B98C" />
      <Path d="M74 124 C74 108 84 100 96 100 C108 100 118 108 118 124 Z" fill="#EFD9A6" />
      <Ellipse cx="96" cy="124" rx="30" ry="6" fill="#F6E7BE" />

      {/* Mukha */}
      <Circle cx="89" cy="131" r="2.4" fill="#33241B" />
      <Circle cx="103" cy="131" r="2.4" fill="#33241B" />
      <Path
        d="M90 138 q6 5 12 0"
        fill="none"
        stroke="#33241B"
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Kaliwang braso */}
      <Path
        d="M60 170 C54 180 54 190 56 198"
        fill="none"
        stroke="#1F4E3A"
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Circle cx="57" cy="200" r="7" fill="#E9B98C" />

      {/* Kanang braso papunta sa talong */}
      <Path
        d="M132 170 C144 166 150 160 154 152"
        fill="none"
        stroke="#1F4E3A"
        strokeWidth={13}
        strokeLinecap="round"
      />

      {/* Talong */}
      <Path
        d="M170 78 C188 78 196 100 194 124 C192 156 182 176 170 176 C158 176 148 156 146 124 C144 100 152 78 170 78 Z"
        fill="url(#eggBody)"
      />
      <Ellipse cx="163" cy="116" rx="5" ry="20" fill="#FFFFFF" opacity={0.18} />

      {/* Calyx at tangkay */}
      <Path
        d="M170 78 C162 74 154 66 152 56 C160 60 166 64 170 72 C174 64 180 60 188 56 C186 66 178 74 170 78 Z"
        fill="#3E7D4A"
      />
      <Path
        d="M169 58 C169 52 171 48 176 45"
        fill="none"
        stroke="#2F6B3C"
        strokeWidth={4.5}
        strokeLinecap="round"
      />

      {/* Kamay na may hawak sa talong */}
      <Circle cx="150" cy="150" r="9" fill="#E9B98C" />
    </Svg>
  );
}
