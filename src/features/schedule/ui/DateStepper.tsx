import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/shared/ui/primitives';
import { font, theme } from '@/shared/theme';

export function DateStepper({
  label,
  onPrevious,
  onNext,
  caption,
  canGoBack,
  canGoForward,
}: {
  label: string;
  onPrevious: () => void;
  onNext: () => void;
  caption?: string | null;
  canGoBack: boolean;
  canGoForward: boolean;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Назад"
        accessibilityState={{ disabled: !canGoBack }}
        disabled={!canGoBack}
        onPress={onPrevious}
        style={[styles.step, !canGoBack && styles.stepDisabled]}
      >
        <Icon name="chevron-left" color={canGoBack ? theme.ink : theme.muted} />
      </Pressable>
      <View style={styles.stepCopy}>
        <Text style={styles.stepLabel}>{label}</Text>
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Далі"
        accessibilityState={{ disabled: !canGoForward }}
        disabled={!canGoForward}
        onPress={onNext}
        style={[styles.step, !canGoForward && styles.stepDisabled]}
      >
        <Icon
          name="chevron-right"
          color={canGoForward ? theme.ink : theme.muted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  step: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: theme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: {
    opacity: 0.4,
  },
  stepCopy: {
    flex: 1,
    alignItems: 'center',
  },
  stepLabel: {
    fontFamily: font.bold,
    fontSize: 16,
    color: theme.ink,
    textAlign: 'center',
  },
  caption: {
    fontFamily: font.regular,
    color: theme.muted,
    fontSize: 12,
    marginTop: 2,
  },
});
