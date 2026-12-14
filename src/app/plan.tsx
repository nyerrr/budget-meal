import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Divider } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { duration, peso } from '@/lib/format';
import { dayLabel, mealLabel } from '@/lib/labels';
import { budgetStatus, dishOf, slotCost, swapOptions } from '@/lib/plan';
import { colors, radius, spacing, tap } from '@/theme';

export default function PlanScreen() {
  const { plan, budget, ownedSet, equipmentSet, build, swap } = usePlan();
  const [editing, setEditing] = useState<{ day: number; meal: number } | null>(null);

  if (!plan) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No plan yet</Text>
        <Text style={styles.emptyText}>Pick your budget, days and meals first.</Text>
        <Button label="Back to budget" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const status = budgetStatus(plan, budget, ownedSet);

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.screen}>
        <Card style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total cost</Text>
            <Text style={styles.summaryValue}>{peso(status.total)}</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${status.usedRatio * 100}%` },
                status.over && styles.fillOver,
              ]}
            />
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Budget</Text>
            <Text style={styles.summaryValue}>{peso(status.budget)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>People</Text>
            <Text style={styles.summaryValue}>{plan.people}</Text>
          </View>
          <Text style={[styles.remaining, status.over && styles.remainingOver]}>
            {status.over
              ? `Over by ${peso(Math.abs(status.remaining))}`
              : `Left: ${peso(status.remaining)}`}
          </Text>
          {status.saved > 0.01 ? (
            <Text style={styles.saved}>
              Saved from your pantry: {peso(status.saved)}
            </Text>
          ) : null}
        </Card>

        {plan.grid.map((row, day) => {
          const dayTotal = row.reduce(
            (sum, _name, meal) => sum + slotCost(dishOf(plan, day, meal), plan.people, ownedSet),
            0,
          );
          return (
            <Card key={day} style={styles.dayCard}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{dayLabel(day)}</Text>
                <Text style={styles.dayTotal}>{peso(dayTotal)}</Text>
              </View>
              {row.map((name, meal) => {
                const dish = dishOf(plan, day, meal);
                const cost = slotCost(dish, plan.people, ownedSet);
                return (
                  <Pressable
                    key={meal}
                    accessibilityRole="button"
                    accessibilityLabel={`${mealLabel(meal, plan.mealsPerDay)}: ${dish.name}, ${peso(
                      cost,
                    )}. Tap to swap.`}
                    onPress={() => setEditing({ day, meal })}
                    style={({ pressed }) => [styles.meal, pressed && styles.pressed]}
                  >
                    <View style={styles.mealText}>
                      <Text style={styles.mealLabel}>{mealLabel(meal, plan.mealsPerDay)}</Text>
                      <Text style={styles.dishName}>{dish.name}</Text>
                      <Text style={styles.meta}>
                        {duration(dish.cookMinutes)} · {dish.equipment}
                      </Text>
                    </View>
                    <View style={styles.mealRight}>
                      <Text style={styles.cost}>{peso(cost)}</Text>
                      <Pressable
                        hitSlop={10}
                        accessibilityRole="link"
                        accessibilityLabel={`${dish.name} recipe`}
                        onPress={() =>
                          router.push({ pathname: '/dish/[name]', params: { name: dish.name } })
                        }
                      >
                        <Text style={styles.link}>Recipe</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </Card>
          );
        })}

        <Button label="View shopping list" onPress={() => router.push('/shopping')} />
        <Button label="New plan" variant="secondary" onPress={() => build()} />
      </ScrollView>

      {editing ? (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setEditing(null)}
        >
          <View style={styles.backdrop}>
            <Pressable
              style={styles.backdropFill}
              accessibilityLabel="Close the list"
              onPress={() => setEditing(null)}
            />
            <View style={styles.sheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>
                  Swap {mealLabel(editing.meal, plan.mealsPerDay)} · {dayLabel(editing.day)}
                </Text>
                <Pressable hitSlop={10} onPress={() => setEditing(null)}>
                  <Text style={styles.link}>Close</Text>
                </Pressable>
              </View>
              <Divider />
              <FlatList
                data={swapOptions(plan, editing.day, editing.meal, ownedSet, equipmentSet)}
                keyExtractor={(item) => item.dish.name}
                initialNumToRender={12}
                renderItem={({ item }) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${item.dish.name}, ${peso(item.cost)}`}
                    onPress={() => {
                      swap(editing.day, editing.meal, item.dish.name);
                      setEditing(null);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      item.isCurrent && styles.optionCurrent,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.optionText}>
                      <Text style={styles.optionName}>{item.dish.name}</Text>
                      <Text style={styles.meta}>
                        {duration(item.dish.cookMinutes)} · {item.dish.equipment}
                        {item.isCurrent ? ' · current' : ''}
                      </Text>
                    </View>
                    <View style={styles.optionRight}>
                      <Text style={styles.cost}>{peso(item.cost)}</Text>
                      {item.isCurrent ? null : (
                        <Text style={[styles.delta, item.delta > 0 ? styles.deltaUp : styles.deltaDown]}>
                          {item.delta > 0 ? `+${peso(item.delta)}` : peso(item.delta)}
                        </Text>
                      )}
                    </View>
                  </Pressable>
                )}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    color: colors.brandDark,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brandDark,
  },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#dcfce7',
    overflow: 'hidden',
    marginVertical: spacing.xs,
  },
  fill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: colors.brand,
  },
  fillOver: {
    backgroundColor: colors.danger,
  },
  remaining: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brandDark,
  },
  remainingOver: {
    color: colors.danger,
  },
  saved: {
    fontSize: 14,
    color: colors.brandDark,
  },
  dayCard: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  dayTotal: {
    fontSize: 15,
    color: colors.muted,
  },
  meal: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 12,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  mealText: {
    flex: 1,
    gap: 2,
  },
  mealLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  dishName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: 13,
    color: colors.muted,
  },
  mealRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  cost: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  link: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdropFill: {
    flex: 1,
  },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  sheetTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 12,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  optionCurrent: {
    backgroundColor: colors.brandSoft,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  optionRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  delta: {
    fontSize: 13,
    fontWeight: '700',
  },
  deltaUp: {
    color: colors.danger,
  },
  deltaDown: {
    color: colors.brand,
  },
});
