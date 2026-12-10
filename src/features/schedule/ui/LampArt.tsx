import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { theme } from '@/shared/theme';

export function LampArt({ glow = theme.yellow }: { glow?: string }) {
  return (
    <Svg width={108} height={108} viewBox="0 0 108 108">
      <Circle cx="62" cy="58" r="34" fill={glow} opacity={0.45} />
      <Path
        d="M24 86h46"
        stroke="#D9B56A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M40 86V48"
        stroke="#C9A15A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M40 48h28"
        stroke="#C9A15A"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Path
        d="M62 34c10 2 16 12 14 22H50c-1-10 4-20 12-22Z"
        fill="#FFF7D8"
        stroke="#E2BE6A"
        strokeWidth="2"
      />
      <Ellipse cx="63" cy="56" rx="7" ry="5" fill={theme.yellow} />
      <Rect x="58" y="60" width="10" height="6" rx="2" fill="#E7C27A" />
    </Svg>
  );
}
