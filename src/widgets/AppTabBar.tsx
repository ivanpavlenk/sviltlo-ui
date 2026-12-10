import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

const LABELS: Record<string, string> = {
  index: 'Головна',
  schedule: 'Графік',
  notifications: 'Сповіщення',
  settings: 'Налаштування',
};

function iconFor(name: string): IconName {
  if (name === 'schedule') return 'calendar';
  if (name === 'notifications') return 'bell';
  if (name === 'settings') return 'settings';
  return 'home';
}

export function AppTabBar({
  state,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const color = focused ? theme.ink : theme.muted;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            onPress={() => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!focused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            }}
            style={styles.item}
          >
            <View style={[styles.iconWrap, focused && styles.iconActive]}>
              <Icon name={iconFor(route.name)} color={color} size={22} />
            </View>
            <Text style={[styles.label, { color }]}>
              {LABELS[route.name] ?? route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: theme.card,
    borderTopWidth: 1,
    borderTopColor: theme.line,
    paddingTop: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  iconWrap: {
    width: 42,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: {
    backgroundColor: theme.yellowSoft,
  },
  label: {
    fontFamily: font.bold,
    fontSize: 11,
  },
});
