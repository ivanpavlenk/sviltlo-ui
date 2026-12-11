import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card, Icon } from '@/shared/ui/primitives';
import { toMinutes, type KyivClock } from '@/shared/lib/time/time-formatter';
import { font, theme } from '@/shared/theme';
import type { Schedule } from '@/entities/schedule';

import { dayShare, intervalShare, layoutDayLabels } from '../lib/day-labels';

const POWER = '#8ED7AE';
const OUTAGE = '#F08B8E';

export function DayProgress({
  schedule,
  clock,
}: {
  schedule: Schedule | null;
  clock: KyivClock;
}) {
  const [width, setWidth] = useState(0);
  const outages = [...(schedule?.outages ?? [])].sort(
    (left, right) => toMinutes(left.start) - toMinutes(right.start),
  );
  const labels = layoutDayLabels(outages, width);
  const now = dayShare(clock.minutes);

  if (!schedule || schedule.outages === null) {
    return (
      <Text style={styles.empty}>На сьогодні графік ще не опубліковано</Text>
    );
  }

  return (
    <Card style={styles.card}>
      {outages.length === 0 ? (
        <Text style={styles.allOn}>Сьогодні світло буде весь день</Text>
      ) : (
        <View style={styles.intervals}>
          {outages.map((item) => (
            <View key={`${item.start}-${item.end}`} style={styles.interval}>
              <View style={styles.bolt}>
                <Icon name="flash" size={14} color={theme.red} />
              </View>
              <Text style={styles.range}>
                {item.start} – {item.end}
              </Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>Немає світла</Text>
              </View>
            </View>
          ))}
        </View>
      )}
      <View>
        <View
          style={styles.scale}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          <View style={styles.track}>
            {outages.map((item) => {
              const share = intervalShare(item.start, item.end);

              if (!share) {
                return null;
              }

              return (
                <View
                  key={`${item.start}-${item.end}`}
                  style={[
                    styles.segment,
                    { left: share.left, width: share.width },
                  ]}
                />
              );
            })}
          </View>
          <View style={[styles.knob, { left: `${now * 100}%` }]} />
        </View>
        {labels.length > 0 ? (
          <View style={styles.labels}>
            {labels.map((label) => (
              <Text
                key={label.key}
                style={[styles.label, { left: label.left, width: label.width }]}
              >
                {label.text}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  intervals: {
    gap: 10,
  },
  interval: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bolt: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: theme.redSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  range: {
    flex: 1,
    fontFamily: font.bold,
    fontSize: 15,
    color: theme.ink,
  },
  pill: {
    borderRadius: 999,
    backgroundColor: theme.redSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pillText: {
    fontFamily: font.semibold,
    fontSize: 12,
    color: theme.red,
  },
  allOn: {
    fontFamily: font.bold,
    fontSize: 16,
    lineHeight: 22,
    color: theme.ink,
  },
  scale: {
    height: 22,
    justifyContent: 'center',
  },
  track: {
    height: 10,
    borderRadius: 999,
    backgroundColor: POWER,
    overflow: 'hidden',
  },
  segment: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: OUTAGE,
  },
  knob: {
    position: 'absolute',
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 7,
    backgroundColor: theme.card,
    borderWidth: 3,
    borderColor: theme.ink,
  },
  labels: {
    height: 16,
    marginTop: 6,
  },
  label: {
    position: 'absolute',
    textAlign: 'center',
    fontFamily: font.semibold,
    fontSize: 12,
    color: theme.ink,
  },
  empty: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
