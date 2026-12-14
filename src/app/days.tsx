import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Chip } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso } from '@/lib/format';
import { colors, spacing } from '@/theme';

const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

export default function DaysScreen() {
  const { budget, days, people, setDays } = usePlan();

  return (
    <StepScreen
      step={3}
      title="How many days are you planning for?"
      hint={`For ${people} ${people === 1 ? 'person' : 'people'}, your ${peso(budget)} budget is about ${peso(budget / days)} per day.`}
      actionLabel="Next"
      onAction={() => router.push('/equipment')}
    >
      <View style={styles.row}>
        {DAY_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={String(value)}
            active={days === value}
            onPress={() => setDays(value)}
            accessibilityLabel={`${value} days`}
          />
        ))}
      </View>

      <Text style={styles.note}>
        A week is the usual run. You can always build a new plan later.
      </Text>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
