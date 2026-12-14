import { router } from 'expo-router';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Chip } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { pesoShort } from '@/lib/format';
import { colors, radius, spacing } from '@/theme';

const BUDGETS = [500, 1000, 1500, 2000];

export default function BudgetScreen() {
  const { budget, setBudget } = usePlan();

  return (
    <StepScreen
      step={1}
      title="How much is your budget?"
      hint="This is for all the meals you're about to plan, not per meal."
      actionLabel="Next"
      actionDisabled={budget === 0}
      onAction={() => router.push('/people')}
    >
      <View style={styles.row}>
        {BUDGETS.map((value) => (
          <Chip
            key={value}
            label={pesoShort(value)}
            active={budget === value}
            onPress={() => setBudget(value)}
          />
        ))}
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.pesoSign}>{'\u20B1'}</Text>
        <TextInput
          style={styles.amountInput}
          value={budget > 0 ? String(budget) : ''}
          onChangeText={(text) => setBudget(Number(text.replace(/[^0-9]/g, '').slice(0, 5)) || 0)}
          keyboardType="number-pad"
          maxLength={5}
          selectTextOnFocus
          placeholder="0"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Budget in pesos"
        />
      </View>

      <Text style={styles.note}>
        Any amount works. If it’s tight, we’ll fill the plan with the cheapest meals that still
        fit.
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
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    minHeight: 76,
    backgroundColor: colors.bg,
  },
  pesoSign: {
    fontSize: 26,
    fontWeight: '600',
    color: colors.brand,
  },
  amountInput: {
    flex: 1,
    minHeight: 52,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.text,
    paddingHorizontal: spacing.sm,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
