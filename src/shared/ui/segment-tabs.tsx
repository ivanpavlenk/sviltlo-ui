import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, theme } from '@/shared/theme';

export function SegmentTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.tabs}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            onPress={() => onChange(option.id)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text
              style={[styles.tabLabel, selected && styles.tabLabelSelected]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#F8E7BE',
    borderRadius: 18,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSelected: {
    backgroundColor: theme.card,
  },
  tabLabel: {
    fontFamily: font.semibold,
    color: theme.muted,
    fontSize: 15,
  },
  tabLabelSelected: {
    color: theme.ink,
    fontFamily: font.bold,
  },
});
