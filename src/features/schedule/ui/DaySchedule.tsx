import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';
import type { Schedule } from '@/entities/schedule';

import { buildSlots, slotLabel, type PowerState } from '../lib/power';

const TONE: Record<PowerState, { bg: string; fg: string; icon: IconName }> = {
  on: { bg: theme.greenSoft, fg: theme.green, icon: 'flash' },
  off: { bg: theme.redSoft, fg: theme.red, icon: 'flash' },
  partial: { bg: theme.orangeSoft, fg: theme.orange, icon: 'flash' },
  unknown: { bg: theme.yellowSoft, fg: theme.muted, icon: 'clock' },
};

export function DayScheduleList({ schedule }: { schedule: Schedule | null }) {
  if (!schedule || schedule.outages === null) {
    return (
      <Text style={styles.empty}>На цей день графік ще не опубліковано</Text>
    );
  }

  return (
    <View style={styles.list}>
      {buildSlots(schedule.outages).map((slot) => {
        const tone = TONE[slot.state];
        return (
          <View key={slot.start} style={styles.item}>
            <View style={[styles.badge, { backgroundColor: tone.bg }]}>
              <Icon name={tone.icon} size={18} color={tone.fg} />
            </View>
            <Text style={styles.range}>
              {slot.start}–{slot.end}
            </Text>
            <Text style={[styles.state, { color: tone.fg }]}>
              {slotLabel(slot.state)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  list: {
    gap: 10,
  },
  item: {
    backgroundColor: theme.card,
    borderRadius: 18,
    minHeight: 64,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  range: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
  },
  state: {
    fontFamily: font.semibold,
    fontSize: 14,
  },
});
