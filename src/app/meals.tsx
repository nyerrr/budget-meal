import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Card, Chip, Divider, StateBanner } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, pesoShort } from '@/lib/format';
import { cheapestDishFor } from '@/lib/plan';
import { colors, spacing, tabularNums, typography } from '@/theme';

const MEAL_OPTIONS = [
  { value: 1, label: '1 meal', desc: 'One main home-cooked meal' },
  { value: 2, label: '2 meals', desc: 'Lunch & dinner, or brunch & dinner' },
  { value: 3, label: '3 meals', desc: 'Breakfast, lunch & dinner' },
];

export default function MealsScreen() {
  const { budget, days, mealsPerDay, people, equipmentSet, setMealsPerDay } = usePlan();
  const cheapest = cheapestDishFor(equipmentSet);

  const slots = days * mealsPerDay;
  const perMeal = slots > 0 ? budget / slots : 0;
  const perPerson = people > 0 ? perMeal / people : 0;
  const perDay = perMeal * mealsPerDay;
  const minimum = cheapest.withRicePerServing * slots * people;
  const tooSmall = budget > 0 && budget < minimum;
  const selectedDesc = MEAL_OPTIONS.find((m) => m.value === mealsPerDay)?.desc;

  return (
    <StepScreen
      step={5}
      title="How many meals a day?"
      hint="Pick the meals you actually cook. Three covers breakfast, lunch, and dinner."
      actionLabel="Next"
      onAction={() => router.push('/pantry')}
    >
      <View style={styles.row}>
        {MEAL_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={mealsPerDay === option.value}
            onPress={() => setMealsPerDay(option.value)}
            accessibilityLabel={`${option.value} meals a day`}
            style={styles.chip}
          />
        ))}
      </View>

      {selectedDesc ? <Text style={styles.descText}>{selectedDesc}</Text> : null}

      <Card style={styles.summary}>
        <View style={styles.highlightGrid}>
          <View style={styles.highlightBox}>
            <Text style={styles.highlightLabel}>Per meal</Text>
            <Text style={styles.highlightValue}>{peso(perMeal)}</Text>
          </View>
          <View style={styles.highlightDivider} />
          <View style={styles.highlightBox}>
            <Text style={styles.highlightLabel}>Per person</Text>
            <Text style={styles.highlightValue}>{peso(perPerson)}</Text>
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Per day</Text>
          <Text style={styles.summaryValue}>{peso(perDay)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total meals</Text>
          <Text style={styles.summaryValue}>
            {slots} {slots === 1 ? 'meal' : 'meals'} ? {people}{' '}
            {people === 1 ? 'person' : 'people'}
          </Text>
        </View>
      </Card>

      {tooSmall ? (
        <StateBanner
          tone="warning"
          title="Budget is below minimum dish cost"
          message={`${pesoShort(budget)} isn't enough for ${slots} meals for ${people} ${
            people === 1 ? 'person' : 'people'
          }. The cheapest compatible dish is ${cheapest.name} at ${peso(
            cheapest.withRicePerServing * people,
          )} per meal (minimum ${pesoShort(minimum)}).`}
        />
      ) : null}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
  },
  descText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  summary: {
    gap: spacing.sm,
  },
  highlightGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  highlightBox: {
    flex: 1,
    gap: spacing.xs,
  },
  highlightDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  highlightLabel: {
    ...typography.caption,
    color: colors.muted,
  },
  highlightValue: {
    ...typography.h1,
    color: colors.brand,
    ...tabularNums,
  },
  divider: {
    marginVertical: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    ...tabularNums,
  },
});
