import { StyleSheet, Text, View } from 'react-native';

import { font, theme } from '@/shared/theme';

export function ScreenTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.titleBlock}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    gap: 4,
  },
  title: {
    fontFamily: font.extra,
    fontSize: 32,
    color: theme.ink,
  },
  subtitle: {
    fontFamily: font.regular,
    fontSize: 15,
    color: theme.muted,
  },
});
