import { type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { font, theme } from '@/shared/theme';

export type IconName =
  | 'home'
  | 'calendar'
  | 'bell'
  | 'settings'
  | 'grid'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'flash'
  | 'check'
  | 'clock';

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const PATHS: Record<Exclude<IconName, 'flash'>, string> = {
  home: 'M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-5.2v-5.6h-3.6V21H5a1 1 0 0 1-1-1v-8.8Z',
  calendar:
    'M7 3.5v3M17 3.5v3M4.5 9.5h15M6.5 5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  bell: 'M6.2 16.2h11.6l-1.15-1.9a5.5 5.5 0 0 1-.85-2.9V9.2a4 4 0 0 0-8 0v2.2a5.5 5.5 0 0 1-.85 2.9l-1.15 1.9ZM9.2 16.6a2.8 2.8 0 0 0 5.6 0',
  settings:
    'M4 8h9.2M17.8 8H20M4 16h2.2M10.2 16H20M14 8a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 0 0-4.4 0ZM6 16a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 0 0-4.4 0Z',
  grid: 'M4 4h6.2v6.2H4V4ZM13.8 4H20v6.2h-6.2V4ZM4 13.8h6.2V20H4v-6.2ZM13.8 13.8H20V20h-6.2v-6.2Z',
  'chevron-left': 'M14.2 5.5 7.8 12l6.4 6.5',
  'chevron-right': 'M9.8 5.5 16.2 12l-6.4 6.5',
  'chevron-down': 'M5.5 9.2 12 15.8l6.5-6.6',
  check: 'M5 12.4 9.4 17 19 7',
  clock: 'M12 7.2V12l3 2M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z',
};

export function Icon({
  name,
  size = 22,
  color = theme.ink,
  strokeWidth = 1.8,
}: IconProps) {
  if (name === 'flash') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M13 2.5 4.8 13.2h6.1L9.6 21.5 19.2 10.2h-6.2L13 2.5Z"
          fill={color}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={PATHS[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  disabled = false,
  tone = 'yellow',
  icon,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'yellow' | 'ghost';
  icon?: IconName;
}) {
  const background = tone === 'ghost' ? theme.card : theme.yellow;
  const color = theme.ink;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: background,
          opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
        },
      ]}
    >
      {icon ? <Icon name={icon} color={color} size={18} /> : null}
      <Text style={[styles.buttonLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderRadius: 24,
    padding: 16,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 3,
  },
  button: {
    minHeight: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  buttonLabel: {
    fontFamily: font.bold,
    fontSize: 16,
  },
});
