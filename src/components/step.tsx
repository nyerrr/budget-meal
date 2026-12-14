import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { colors, spacing } from '@/theme';

/** Setup screens: budget, people, days, equipment, meals, pantry. */
export const TOTAL_STEPS = 6;

/** Progress dots + "Step N of 4", shared by the setup screens. */
export function StepProgress({ step }: { step: number }) {
  return (
    <View
      style={styles.progress}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${TOTAL_STEPS}`}
      accessibilityValue={{ min: 1, max: TOTAL_STEPS, now: step }}
    >
      <View style={styles.dots}>
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <View key={index} style={[styles.dot, index < step && styles.dotOn]} />
        ))}
      </View>
      <Text style={styles.stepText}>
        Step {step} of {TOTAL_STEPS}
      </Text>
    </View>
  );
}

/**
 * One question per screen: progress, title, hint, the input, and a pinned
 * Next button. Keeps every setup screen the same height and rhythm.
 */
export function StepScreen({
  step,
  title,
  hint,
  children,
  actionLabel,
  onAction,
  actionDisabled = false,
}: {
  step: number;
  title: string;
  hint?: string;
  children: ReactNode;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
}) {
  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <StepProgress step={step} />
        <View style={styles.heading}>
          <Text style={styles.title}>{title}</Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
        {children}
      </ScrollView>

      <View style={styles.footer}>
        <Button label={actionLabel} onPress={onAction} disabled={actionDisabled} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dots: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    backgroundColor: colors.border,
  },
  dotOn: {
    backgroundColor: colors.brand,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  heading: {
    gap: spacing.sm,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.text,
  },
  hint: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.bg,
  },
});
