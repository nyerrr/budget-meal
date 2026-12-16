import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Card, InteractivePressable } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { colors, radius, spacing, tabularNums, typography } from '@/theme';

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

export default function PeopleScreen() {
  const { people, setPeople } = usePlan();

  return (
    <StepScreen
      step={2}
      title="How many are going to eat?"
      hint="Every meal gets one plate per person, so this scales how much you cook and buy."
      actionLabel="Next"
      onAction={() => router.push('/days')}
    >
      <View style={styles.grid}>
        {PEOPLE_OPTIONS.map((value) => {
          const active = people === value;
          return (
            <InteractivePressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${value} ${value === 1 ? 'person' : 'people'}`}
              onPress={() => setPeople(value)}
              containerStyle={styles.tileWrap}
              style={({ hovered }) => [
                styles.tile,
                hovered && !active && styles.tileHover,
                active && styles.tileActive,
                active && hovered && styles.tileActiveHover,
              ]}
            >
              <Text style={[styles.tileValue, active && styles.tileTextActive]}>{value}</Text>
              <Text style={[styles.tileLabel, active && styles.tileSubActive]}>
                {value === 1 ? 'person' : 'people'}
              </Text>
            </InteractivePressable>
          );
        })}
      </View>

      <Card variant="muted" style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          {people === 1 ? 'Solo plan' : `Cooking for ${people}`}
        </Text>
        <Text style={styles.infoText}>
          {people === 1
            ? 'Portions are sized for 1 plate per meal. Recipe servings still scale at per-serving cost.'
            : `Every meal includes ${people} plates, and ingredient quantities scale automatically.`}
        </Text>
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tileWrap: {
    width: '31.5%',
    flexGrow: 1,
  },
  tile: {
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  tileHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  tileActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  tileActiveHover: {
    backgroundColor: colors.brandHover,
    borderColor: colors.brandHover,
  },
  tileValue: {
    ...typography.h1,
    color: colors.text,
    ...tabularNums,
  },
  tileLabel: {
    ...typography.caption,
    color: colors.muted,
  },
  tileTextActive: {
    color: colors.onAccent,
  },
  tileSubActive: {
    color: colors.onAccent,
  },
  infoCard: {
    gap: spacing.xs,
  },
  infoTitle: {
    ...typography.h3,
    color: colors.text,
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
