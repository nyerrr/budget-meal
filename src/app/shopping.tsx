import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Divider } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, quantity } from '@/lib/format';
import { RICE_PRICE_PER_GRAM, budgetStatus, shoppingList } from '@/lib/plan';
import { colors, spacing } from '@/theme';

export default function ShoppingScreen() {
  const { plan, budget } = usePlan();

  if (!plan) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Wala pang listahan</Text>
        <Text style={styles.emptyText}>Gumawa muna ng meal plan bago tingnan ang pamilihin.</Text>
        <Button label="Bumalik sa budget" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const list = shoppingList(plan);
  const status = budgetStatus(plan, budget);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Card style={styles.summary}>
        <Text style={styles.summaryTitle}>
          {list.meals} {list.meals === 1 ? 'meal' : 'meals'} sa {plan.days} araw
        </Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Sangkap</Text>
          <Text style={styles.summaryValue}>{peso(list.ingredientsCost)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bigas ({quantity(list.riceGrams)} g)</Text>
          <Text style={styles.summaryValue}>{peso(list.riceCost)}</Text>
        </View>
        <Divider />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Kabuuan</Text>
          <Text style={styles.totalValue}>{peso(list.total)}</Text>
        </View>
        <Text style={[styles.budgetLine, status.over && styles.budgetOver]}>
          {status.over
            ? `Sobra ng ${peso(Math.abs(status.remaining))} sa budget`
            : `Pasok sa budget: ${peso(status.budget)}, natitira ${peso(
                Math.round((status.budget - list.total) * 100) / 100,
              )}`}
        </Text>
      </Card>

      <Text style={styles.sectionTitle}>Bibilhin</Text>
      <Card style={styles.itemsCard}>
        {list.items.map((item, index) => (
          <View
            key={`${item.name}-${item.unit}`}
            style={[styles.item, index === list.items.length - 1 && styles.itemLast]}
          >
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemQty}>
                {quantity(item.qty)} {item.unit}
              </Text>
            </View>
            <Text style={styles.itemCost}>{peso(item.cost)}</Text>
          </View>
        ))}
        <View style={[styles.item, styles.itemLast, styles.riceItem]}>
          <View style={styles.itemText}>
            <Text style={styles.itemName}>bigas</Text>
            <Text style={styles.itemQty}>{quantity(list.riceGrams)} g</Text>
          </View>
          <Text style={styles.itemCost}>{peso(list.riceCost)}</Text>
        </View>
      </Card>

      <Text style={styles.footnote}>
        Presyo kada kilo, bundle, o lata. Bigas lang ang hindi kasama sa recipe ng ulam —{' '}
        {peso(RICE_PRICE_PER_GRAM * 1000)} kada kilo ang basehan. Hindi kasama ang gas, kuryente, at
        rekado.
      </Text>

      <Button label="Balik sa plan" variant="secondary" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.md,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  emptyText: {
    fontSize: 16,
    color: colors.muted,
    lineHeight: 22,
  },
  summary: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brandSoft,
    gap: spacing.sm,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: colors.brandDark,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.brandDark,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.brandDark,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brandDark,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.brandDark,
  },
  budgetLine: {
    fontSize: 14,
    color: colors.brandDark,
  },
  budgetOver: {
    fontWeight: '700',
    color: colors.danger,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  itemsCard: {
    paddingVertical: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  riceItem: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'capitalize',
  },
  itemQty: {
    fontSize: 13,
    color: colors.muted,
  },
  itemCost: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
