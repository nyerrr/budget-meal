import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, pesoShort } from '@/lib/format';
import { CHEAPEST_DISH } from '@/lib/plan';
import { colors, radius, spacing } from '@/theme';

const BUDGETS = [500, 1000, 1500, 2000];
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7];
const MEAL_OPTIONS = [1, 2, 3];

export default function BudgetScreen() {
  const { budget, days, mealsPerDay, owned, setBudget, setDays, setMealsPerDay } = usePlan();

  const slots = days * mealsPerDay;
  const perMeal = slots > 0 ? budget / slots : 0;
  const perDay = perMeal * mealsPerDay;
  const minimum = CHEAPEST_DISH.withRicePerServing * slots;
  const tooSmall = budget > 0 && budget < minimum;

  const start = () => {
    router.push('/pantry');
  };

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Magkano ang budget mo?</Text>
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
          accessibilityLabel="Budget sa piso"
        />
      </View>

      <Text style={styles.title}>Ilang araw?</Text>
      <View style={styles.row}>
        {DAY_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={String(value)}
            active={days === value}
            onPress={() => setDays(value)}
            accessibilityLabel={`${value} araw`}
          />
        ))}
      </View>

      <Text style={styles.title}>Ilang beses kakain sa isang araw?</Text>
      <View style={styles.row}>
        {MEAL_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={`${value}x`}
            active={mealsPerDay === value}
            onPress={() => setMealsPerDay(value)}
            accessibilityLabel={`${value} beses sa isang araw`}
          />
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Piliin ang sangkap na meron ka na sa bahay"
        onPress={() => router.push('/pantry')}
        style={({ pressed }) => [styles.pantryRow, pressed && styles.pressed]}
      >
        <View style={styles.pantryText}>
          <Text style={styles.pantryTitle}>Sangkap sa bahay</Text>
          <Text style={styles.pantryMeta}>
            {owned.length === 0 ? 'Wala pang napili' : `${owned.length} napili`}
          </Text>
        </View>
        <Text style={styles.link}>Piliin</Text>
      </Pressable>

      <Card style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bawat kain</Text>
          <Text style={styles.summaryValue}>{peso(perMeal)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bawat araw</Text>
          <Text style={styles.summaryValue}>{peso(perDay)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Kabuuan</Text>
          <Text style={styles.summaryValue}>
            {slots} {slots === 1 ? 'meal' : 'meals'}
          </Text>
        </View>
      </Card>

      {tooSmall ? (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            Kulang ang {pesoShort(budget)} para sa {slots} meals. Ang pinakamura ay{' '}
            {CHEAPEST_DISH.name} sa {peso(CHEAPEST_DISH.withRicePerServing)} bawat serving, kaya{' '}
            {pesoShort(minimum)} ang kailangan.
          </Text>
        </View>
      ) : null}

      <Button label="Susunod" onPress={start} disabled={budget === 0} />
      <Text style={styles.footnote}>
        Naka-base sa presyo ng 50 Pinoy ulam at 54 sangkap. Puwede mong palitan ang bawat meal
        pagkatapos.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    padding: spacing.xl,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.bg,
  },
  pesoSign: {
    fontSize: 24,
    color: colors.muted,
  },
  amountInput: {
    flex: 1,
    minHeight: 52,
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: spacing.sm,
  },
  summary: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brandSoft,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  pantryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  pressed: {
    opacity: 0.7,
  },
  pantryText: {
    flex: 1,
    gap: 2,
  },
  pantryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  pantryMeta: {
    fontSize: 13,
    color: colors.muted,
  },
  link: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  footnote: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    textAlign: 'center',
  },
});
