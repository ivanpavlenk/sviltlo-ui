import { StyleSheet, Text, View } from 'react-native';

import { Card, Icon } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

import type { LiveStatus } from '../lib/power';
import { LampArt } from './LampArt';

const STATUS_TONE = {
  on: {
    bg: theme.greenSoft,
    fg: theme.green,
    icon: 'check' as const,
    glow: '#FFE08A',
  },
  off: {
    bg: theme.redSoft,
    fg: theme.red,
    icon: 'flash' as const,
    glow: '#F6C7C4',
  },
  unknown: {
    bg: theme.yellowSoft,
    fg: theme.muted,
    icon: 'clock' as const,
    glow: '#F3E2B4',
  },
};

export function CurrentStatusCard({ status }: { status: LiveStatus }) {
  const tone = STATUS_TONE[status.state];

  return (
    <Card style={styles.card}>
      <View style={styles.copy}>
        <View style={[styles.pill, { backgroundColor: tone.bg }]}>
          <Icon name={tone.icon} size={16} color={tone.fg} />
          <Text style={[styles.title, { color: tone.fg }]}>{status.title}</Text>
        </View>
        <Text style={styles.hint}>{status.hint}</Text>
        {status.countdown ? (
          <Text style={styles.countdown}>{status.countdown}</Text>
        ) : null}
      </View>
      <LampArt glow={tone.glow} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 148,
    overflow: 'hidden',
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 14,
  },
  hint: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 14,
    marginTop: 6,
  },
  countdown: {
    fontFamily: font.extra,
    color: theme.ink,
    fontSize: 28,
  },
});
