import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, theme } from '@/shared/theme';
import { Icon } from '@/shared/ui/primitives';
import { LightbulbMark } from '@/shared/ui/lightbulb-mark';

export function HomeHeader({ onBell }: { onBell: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <LightbulbMark />
        <Text style={styles.brandName}>Світло</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Сповіщення"
        onPress={onBell}
        style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
      >
        <Icon name="bell" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandName: {
    fontFamily: font.extra,
    fontSize: 28,
    color: theme.ink,
  },
  bell: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
