import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '@/components/bottom-nav';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Divider,
  EmptyState,
  InteractivePressable,
  SectionHeader,
} from '@/components/ui';
import { usePlan } from '@/context/plan';
import { peso, quantity, round2 } from '@/lib/format';
import { RICE_PRICE_PER_GRAM, shoppingList, type ShoppingItem } from '@/lib/plan';
import { colors, layout, spacing, tabularNums, tap, typography } from '@/theme';

export default function ShoppingScreen() {
  const insets = useSafeAreaInsets();
  const { plan, budget, ownedSet, basket, toggleBasket, clearBasket } = usePlan();

  if (!plan) {
    return (
      <EmptyState
        title="No shopping list yet"
        message="Build a meal plan first to see everything you need to buy."
        actionLabel="Back to home"
        onAction={() => router.replace('/')}
      />
    );
  }

  const list = shoppingList(plan, ownedSet);
  const over = list.toBuyTotal > budget + 0.005;
  const remainder = round2(budget - list.toBuyTotal);

  const toBuyItems: ShoppingItem[] = list.riceOwned
    ? list.toBuy
    : [
        ...list.toBuy,
        {
          name: 'rice',
          unit: 'g',
          qty: list.riceGrams,
          cost: list.riceCost,
          owned: false,
        },
      ];

  const basketSet = new Set(basket);
  const checkedCount = toBuyItems.filter((item) =>
    basketSet.has(`${item.name}-${item.unit}`),
  ).length;

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Card style={styles.summary}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryOverline}>
                {list.meals} {list.meals === 1 ? 'MEAL' : 'MEALS'} · {plan.days}{' '}
                {plan.days === 1 ? 'DAY' : 'DAYS'} · {plan.people}{' '}
                {plan.people === 1 ? 'PERSON' : 'PEOPLE'}
              </Text>
              <Badge
                label={over ? 'Over budget' : 'Within budget'}
                tone={over ? 'danger' : 'sage'}
              />
            </View>

            <View style={styles.heroRow}>
              <Text style={styles.heroLabel}>Estimated to buy</Text>
              <Text style={styles.heroTotal}>{peso(list.toBuyTotal)}</Text>
            </View>

            <Divider style={styles.divider} />

            {list.savedTotal > 0.01 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Saved from pantry</Text>
                <Text style={styles.savedValue}>−{peso(list.savedTotal)}</Text>
              </View>
            ) : null}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Without pantry</Text>
              <Text style={styles.summaryValue}>{peso(list.fullTotal)}</Text>
            </View>

            <Text style={[styles.budgetLine, over && styles.budgetOver]}>
              {over
                ? `Over your ${peso(budget)} budget by ${peso(Math.abs(remainder))}`
                : `${peso(remainder)} left from your ${peso(budget)} budget`}
            </Text>
          </Card>

          <SectionHeader
            title="To buy"
            hint={
              toBuyItems.length > 0
                ? 'Tap items to check them off in your basket'
                : undefined
            }
            right={
              toBuyItems.length > 0 ? (
                <View style={styles.basketMeta}>
                  <Badge
                    label={`${checkedCount}/${toBuyItems.length} checked`}
                    tone={checkedCount === toBuyItems.length ? 'sage' : 'neutral'}
                  />
                  {checkedCount > 0 ? (
                    <Button
                      label="Reset"
                      variant="ghost"
                      size="md"
                      onPress={clearBasket}
                    />
                  ) : null}
                </View>
              ) : undefined
            }
          />

          <Card style={styles.itemsCard}>
            {toBuyItems.length === 0 ? (
              <Text style={styles.emptyRow}>
                Nothing left to buy — your pantry covers every ingredient.
              </Text>
            ) : (
              toBuyItems.map((item, index) => {
                const key = `${item.name}-${item.unit}`;
                return (
                  <CheckableItemRow
                    key={key}
                    item={item}
                    checked={basketSet.has(key)}
                    last={index === toBuyItems.length - 1}
                    onToggle={() => toggleBasket(key)}
                  />
                );
              })
            )}
          </Card>

          {list.owned.length > 0 || list.riceOwned ? (
            <>
              <SectionHeader
                title="Already at home"
                hint="Excluded from your palengke budget"
              />
              <Card variant="muted" style={styles.itemsCard}>
                {list.owned.map((item, index) => (
                  <OwnedItemRow
                    key={`${item.name}-${item.unit}`}
                    item={item}
                    last={index === list.owned.length - 1 && !list.riceOwned}
                  />
                ))}
                {list.riceOwned ? (
                  <OwnedItemRow
                    item={{
                      name: 'rice',
                      unit: 'g',
                      qty: list.riceGrams,
                      cost: list.riceCost,
                      owned: true,
                    }}
                    last
                  />
                ) : null}
              </Card>
            </>
          ) : null}

          <Text style={styles.footnote}>
            Prices are based on kilo, bundle, or can market estimates. Unlisted side rice is
            estimated at {peso(RICE_PRICE_PER_GRAM * 1000)} per kilo. Cooking fuel and minor
            seasonings are excluded.
          </Text>

          <View style={styles.actions}>
            <Button
              label="Edit pantry"
              onPress={() => router.push({ pathname: '/pantry', params: { edit: '1' } })}
            />
            <Button label="Back to meal plan" variant="secondary" onPress={() => router.back()} />
          </View>
        </View>
      </ScrollView>
      <BottomNav active="shopping" />
    </View>
  );
}

function CheckableItemRow({
  item,
  checked,
  last,
  onToggle,
}: {
  item: ShoppingItem;
  checked: boolean;
  last: boolean;
  onToggle: () => void;
}) {
  return (
    <InteractivePressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`${item.name}, ${quantity(item.qty)} ${item.unit}, ${peso(item.cost)}`}
      onPress={onToggle}
      style={({ hovered }) => [
        styles.item,
        hovered && styles.itemHover,
        last && styles.itemLast,
        checked && styles.itemChecked,
      ]}
    >
      <Checkbox checked={checked} tone="brand" />
      <View style={styles.itemText}>
        <Text style={[styles.itemName, checked && styles.checkedText]}>{item.name}</Text>
        <Text style={styles.itemQty}>
          {quantity(item.qty)} {item.unit}
        </Text>
      </View>
      <Text style={[styles.itemCost, checked && styles.checkedText]}>{peso(item.cost)}</Text>
    </InteractivePressable>
  );
}

function OwnedItemRow({ item, last }: { item: ShoppingItem; last: boolean }) {
  return (
    <View style={[styles.item, last && styles.itemLast]}>
      <View style={styles.itemText}>
        <View style={styles.ownedNameRow}>
          <Text style={styles.ownedName}>{item.name}</Text>
          <Badge label="At home" tone="sage" />
        </View>
        <Text style={styles.itemQty}>
          {quantity(item.qty)} {item.unit}
        </Text>
      </View>
      <Text style={styles.ownedCost}>{peso(item.cost)}</Text>
    </View>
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
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.lg,
  },
  summary: {
    gap: spacing.sm,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summaryOverline: {
    ...typography.overline,
    color: colors.muted,
  },
  heroRow: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  heroLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  heroTotal: {
    ...typography.display,
    color: colors.text,
    ...tabularNums,
  },
  divider: {
    marginVertical: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  savedValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.sage,
    ...tabularNums,
  },
  budgetLine: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.sageDark,
    marginTop: spacing.xs,
    ...tabularNums,
  },
  budgetOver: {
    color: colors.danger,
  },
  basketMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  itemsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  emptyRow: {
    padding: spacing.lg,
    color: colors.muted,
    ...typography.body,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 8,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  itemHover: {
    backgroundColor: colors.surfaceHover,
  },
  itemLast: {
    borderBottomWidth: 0,
  },
  itemChecked: {
    opacity: 0.55,
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    ...typography.h3,
    color: colors.text,
    textTransform: 'capitalize',
  },
  itemQty: {
    ...typography.caption,
    color: colors.muted,
    ...tabularNums,
  },
  itemCost: {
    ...typography.h3,
    color: colors.text,
    ...tabularNums,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  ownedNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  ownedName: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  ownedCost: {
    ...typography.body,
    fontWeight: '600',
    color: colors.muted,
    ...tabularNums,
  },
  footnote: {
    ...typography.caption,
    color: colors.muted,
  },
  actions: {
    gap: spacing.sm,
  },
});
