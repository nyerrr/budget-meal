import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Button } from '@/components/ui';
import { colors, layout, radius, spacing, typography } from '@/theme';

/** Setup screens: budget, people, days, equipment, meals, pantry. */
export const TOTAL_STEPS = 6;

/** Segmented progress bar and step counter shared by the setup screens. */
export function StepProgress({ step }: { step: number }) {
  return (
    <View
      style={styles.progress}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${TOTAL_STEPS}`}
      accessibilityValue={{ min: 1, max: TOTAL_STEPS, now: step }}
    >
      <View style={styles.segments}>
        {Array.from({ length: TOTAL_STEPS }, (_, index) => {
          const isCompleted = index < step - 1;
          const isCurrent = index === step - 1;
          return (
            <View
              key={index}
              style={[
                styles.segment,
                isCompleted && styles.segmentCompleted,
                isCurrent && styles.segmentCurrent,
              ]}
            />
          );
        })}
      </View>
      <Badge label={`${step} / ${TOTAL_STEPS}`} tone="neutral" />
    </View>
  );
}

/**
 * One question per screen: progress, heading, body, and pinned primary CTA.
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
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <StepProgress step={step} />
          <View style={styles.heading}>
            <Text style={styles.title}>{title}</Text>
            {hint ? <Text style={styles.hint}>{hint}</Text> : null}
          </View>
          <View style={styles.body}>{children}</View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footerWrap,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <View style={styles.footerInner}>
          <Button label={actionLabel} onPress={onAction} disabled={actionDisabled} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.xl,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  segments: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: radius.xs,
    backgroundColor: colors.border,
  },
  segmentCompleted: {
    backgroundColor: colors.brandBorder,
  },
  segmentCurrent: {
    backgroundColor: colors.brand,
  },
  heading: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  hint: {
    ...typography.body,
    color: colors.textSecondary,
  },
  body: {
    gap: spacing.lg,
  },
  footerWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  footerInner: {
    width: '100%',
    maxWidth: layout.maxWidth,
  },
});
