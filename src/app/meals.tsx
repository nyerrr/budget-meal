import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Card, Chip } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, pesoShort } from '@/lib/format';
import { CHEAPEST_DISH } from '@/lib/plan';
import { colors, radius, spacing } from '@/theme';

const MEAL_OPTIONS = [1, 2, 3];

export default function MealsScreen() {
  const { budget, days, mealsPerDay, setMealsPerDay } = usePlan();

  const slots = days * mealsPerDay;
  const perMeal = slots > 0 ? budget / slots : 0;
  const perDay = perMeal * mealsPerDay;
  const minimum = CHEAPEST_DISH.withRicePerServing * slots;
  const tooSmall = budget > 0 && budget < minimum;

  return (
    <StepScreen
      step={3}
      title="How many meals a day?"
      hint="Pick the meals you actually cook. Three covers breakfast, lunch, and dinner."
      actionLabel="Next"
      onAction={() => router.push('/pantry')}
    >
      <View style={styles.row}>
        {MEAL_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={`${value} ${value === 1 ? 'meal' : 'meals'}`}
            active={mealsPerDay === value}
            onPress={() => setMealsPerDay(value)}
            accessibilityLabel={`${value} meals a day`}
          />
        ))}
      </View>

      <Card style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Per meal</Text>
          <Text style={styles.summaryValue}>{peso(perMeal)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Per day</Text>
          <Text style={styles.summaryValue}>{peso(perDay)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Meals</Text>
          <Text style={styles.summaryValue}>
            {slots} {slots === 1 ? 'meal' : 'meals'} over {days} {days === 1 ? 'day' : 'days'}
          </Text>
        </View>
      </Card>

      {tooSmall ? (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            {pesoShort(budget)} isn’t enough for {slots} meals. The cheapest is{' '}
            {CHEAPEST_DISH.name} at {peso(CHEAPEST_DISH.withRicePerServing)} per serving, so you need{' '}
            {pesoShort(minimum)}.
          </Text>
        </View>
      ) : null}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summary: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brandSoft,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  summaryLabel: {
    fontSize: 17,
    color: colors.brandDark,
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brandDark,
  },
  warning: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningSoft,
  },
  warningText: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.warning,
  },
});
