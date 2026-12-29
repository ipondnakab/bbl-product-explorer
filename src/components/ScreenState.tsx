import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, minTouchTarget, radius, spacing, typography } from '@/src/theme';

type Props = {
  title: string;
  hint?: string;
  error?: boolean;
  action?: { label: string; onPress: () => void };
};

export function ScreenState({ title, hint, error, action }: Props) {
  return (
    <View style={styles.container}>
      <Text accessibilityRole={error ? 'alert' : 'header'} style={styles.title}>
        {title}
      </Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.label}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  title: { ...typography.section, color: colors.text, textAlign: 'center' },
  hint: { ...typography.body, textAlign: 'center', maxWidth: 300, color: colors.muted },
  button: {
    minWidth: minTouchTarget,
    marginTop: spacing.sm,
    minHeight: minTouchTarget,
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  label: { ...typography.label, color: colors.surface, textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
