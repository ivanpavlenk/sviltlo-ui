import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card } from '@/shared/ui/primitives';
import { PreferenceSwitch } from '@/shared/ui/preference-switch';
import { font, theme } from '@/shared/theme';
import type { NotifyLead } from '@/entities/subscription';
import { leadLabel } from '../model/preferences';
import { useNotificationPreferences } from '../model/use-notification-preferences';

const LEADS: NotifyLead[] = [30, 60, 120];

export function NotificationSettingsForm() {
  const { preferences, setPreferences, message, onSave, isSaving, isLoading } =
    useNotificationPreferences();
  return (
    <Card style={styles.card}>
      <Text style={styles.heading}>Сповіщення</Text>
      <PreferenceSwitch
        title="Про відключення"
        subtitle={leadLabel(preferences.notifyBefore)}
        value={preferences.outageEnabled}
        onValueChange={(outageEnabled) =>
          setPreferences((current) => ({ ...current, outageEnabled }))
        }
      />
      {preferences.outageEnabled ? (
        <View style={styles.leads}>
          {LEADS.map((lead) => {
            const selected = preferences.notifyBefore === lead;
            return (
              <Pressable
                key={lead}
                accessibilityRole="button"
                onPress={() =>
                  setPreferences((current) => ({
                    ...current,
                    notifyBefore: lead,
                  }))
                }
                style={[styles.lead, selected && styles.leadSelected]}
              >
                <Text style={styles.leadText}>
                  {lead === 30 ? '30 хв' : lead === 60 ? '1 год' : '2 год'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <PreferenceSwitch
        title="Про зміни графіка"
        subtitle="Коли ДТЕК оновить дані"
        value={preferences.changeEnabled}
        onValueChange={(changeEnabled) =>
          setPreferences((current) => ({ ...current, changeEnabled }))
        }
      />
      <Button
        label={isSaving ? 'Зберігаємо…' : 'Зберегти налаштування'}
        disabled={isSaving || isLoading}
        onPress={() => {
          void onSave();
        }}
      />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  heading: {
    fontFamily: font.extra,
    fontSize: 18,
    color: theme.ink,
  },
  leads: {
    flexDirection: 'row',
    gap: 8,
  },
  lead: {
    flex: 1,
    minHeight: 40,
    borderRadius: 14,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadSelected: {
    backgroundColor: theme.yellow,
  },
  leadText: {
    fontFamily: font.bold,
    color: theme.ink,
  },
  message: {
    fontFamily: font.semibold,
    color: theme.ink,
    fontSize: 13,
    lineHeight: 18,
  },
});
