import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Icon } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

import { useQueue } from '../model/queue-store';
import { QUEUES } from '../model/queues';

export function QueueSelect({
  label,
  hint = 'Черга відключень ДТЕК',
}: {
  label: string;
  hint?: string;
}) {
  const queue = useQueue((state) => state.queue);
  const setQueue = useQueue((state) => state.setQueue);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)}>
        <Card style={styles.card}>
          <View style={styles.icon}>
            <Icon name="grid" size={20} color={theme.yellowDeep} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{queue}</Text>
            <Text style={styles.hint}>{hint}</Text>
          </View>
          <Icon name="chevron-down" color={theme.muted} />
        </Card>
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <Text style={styles.sheetTitle}>Оберіть групу</Text>
            <View style={styles.grid}>
              {QUEUES.map((item) => {
                const selected = item === queue;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    onPress={() => {
                      setQueue(item);
                      setOpen(false);
                    }}
                    style={[styles.queue, selected && styles.queueSelected]}
                  >
                    <Text
                      style={[
                        styles.queueText,
                        selected && styles.queueTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: theme.yellowSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  label: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 13,
  },
  value: {
    fontFamily: font.extra,
    color: theme.ink,
    fontSize: 22,
  },
  hint: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 13,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 28, 18, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 32,
  },
  sheetTitle: {
    fontFamily: font.extra,
    fontSize: 22,
    color: theme.ink,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  queue: {
    width: '30%',
    flexGrow: 1,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueSelected: {
    backgroundColor: theme.yellow,
  },
  queueText: {
    fontFamily: font.bold,
    fontSize: 18,
    color: theme.ink,
  },
  queueTextSelected: {
    fontFamily: font.extra,
  },
});
