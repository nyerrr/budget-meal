import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Divider } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, quantity, round2 } from '@/lib/format';
import { RICE_PRICE_PER_GRAM, shoppingList, type ShoppingItem } from '@/lib/plan';
import { colors, spacing } from '@/theme';

export default function ShoppingScreen() {
  const { plan, budget, ownedSet } = usePlan();

  if (!plan) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Wala pang listahan</Text>
        <Text style={styles.emptyText}>Gumawa muna ng meal plan bago tingnan ang pamilihin.</Text>
        <Button label="Bumalik sa budget" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const list = shoppingList(plan, ownedSet);
  const over = list.toBuyTotal > budget + 0.005;
  const remainder = round2(budget - list.toBuyTotal);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Card style={styles.summary}>
        <Text style={styles.summaryTitle}>
          {list.meals} {list.meals === 1 ? 'meal' : 'meals'} sa {plan.days} araw
        </Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bibilhin</Text>
          <Text style={styles.summaryValue}>{peso(list.toBuyTotal)}</Text>
        </View>
        {list.savedTotal > 0.01 ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Meron ka na (tipid)</Text>
            <Text style={styles.savedValue}>−{peso(list.savedTotal)}</Text>
          </View>
        ) : null}
        <Divider />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Kung bibilhin lahat</Text>
          <Text style={styles.totalValue}>{peso(list.fullTotal)}</Text>
        </View>
        <Text style={[styles.budgetLine, over && styles.budgetOver]}>
          {over
            ? `Sobra ng ${peso(Math.abs(remainder))} sa budget`
            : `Pasok sa budget: ${peso(budget)}, natitira ${peso(remainder)}`}
        </Text>
      </Card>

      <Text style={styles.sectionTitle}>Bibilhin</Text>
      <Card style={styles.itemsCard}>
        {list.toBuy.map((item, index) => (
          <ItemRow
            key={`${item.name}-${item.unit}`}
            item={item}
            last={index === list.toBuy.length - 1 && list.riceOwned}
          />
        ))}
        {list.riceOwned ? null : (
          <ItemRow
            item={{
              name: 'bigas',
              unit: 'g',
              qty: list.riceGrams,
              cost: list.riceCost,
              owned: false,
            }}
            last
          />
        )}
        {list.toBuy.length === 0 ? (
          <Text style={styles.emptyRow}>Wala nang bibilhin — sagana ang pantry mo.</Text>
        ) : null}
      </Card>

      {list.owned.length > 0 || list.riceOwned ? (
        <>
          <Text style={styles.sectionTitle}>Meron ka na</Text>
          <Card style={styles.ownedCard}>
            {list.owned.map((item, index) => (
              <ItemRow
                key={`${item.name}-${item.unit}`}
                item={item}
                last={index === list.owned.length - 1 && list.riceOwned}
                muted
              />
            ))}
            {list.riceOwned ? (
              <ItemRow
                item={{
                  name: 'bigas',
                  unit: 'g',
                  qty: list.riceGrams,
                  cost: list.riceCost,
                  owned: true,
                }}
                last
                muted
              />
            ) : null}
          </Card>
        </>
      ) : null}

      <Text style={styles.footnote}>
        Presyo kada kilo, bundle, o lata. Bigas lang ang hindi kasama sa recipe ng ulam —{' '}
        {peso(RICE_PRICE_PER_GRAM * 1000)} kada kilo ang basehan. Hindi kasama ang gas, kuryente, at
        rekado.
      </Text>

      <Button
        label="I-edit ang sangkap sa bahay"
        variant="secondary"
        onPress={() => router.push('/pantry')}
      />
      <Button label="Balik sa plan" variant="secondary" onPress={() => router.back()} />
    </ScrollView>
  );
}

function ItemRow({
  item,
  last,
  muted = false,
}: {
  item: ShoppingItem;
  last: boolean;
  muted?: boolean;
}) {
  return (
    <View style={[styles.item, last && styles.itemLast]}>
      <View style={styles.itemText}>
        <Text style={[styles.itemName, muted && styles.mutedText]}>{item.name}</Text>
        <Text style={styles.itemQty}>
          {quantity(item.qty)} {item.unit}
        </Text>
      </View>
      <Text style={[styles.itemCost, muted && styles.mutedText]}>{peso(item.cost)}</Text>
    </View>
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
  savedValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.brand,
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
  ownedCard: {
    paddingVertical: 0,
    backgroundColor: colors.card,
  },
  emptyRow: {
    paddingVertical: spacing.lg,
    color: colors.muted,
    fontSize: 15,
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
  mutedText: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  footnote: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
