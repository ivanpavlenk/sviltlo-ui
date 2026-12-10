import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, theme } from '@/shared/theme';

export function PreferenceSwitch({
  title,
  subtitle,
  value,
  onValueChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        onPress={() => onValueChange(!value)}
        style={[styles.track, value && styles.trackOn]}
      >
        <View style={styles.thumb} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: 13,
    color: theme.muted,
  },
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6D8BC',
    padding: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackOn: {
    backgroundColor: theme.yellow,
    justifyContent: 'flex-end',
  },
  thumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
  },
});
