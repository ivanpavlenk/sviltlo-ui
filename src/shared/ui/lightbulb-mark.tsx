import { Image } from 'react-native';

const lightbulb = require('../../../assets/mark.png');

export function LightbulbMark({ size = 56 }: { size?: number }) {
  return (
    <Image
      source={lightbulb}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    />
  );
}
