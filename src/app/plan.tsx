import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '@/components/bottom-nav';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  InteractivePressable,
  StateBanner,
} from '@/components/ui';
import { usePlan } from '@/context/plan';
import { duration, peso } from '@/lib/format';
import { getDishImage } from '@/lib/dish-meta';
import { dayLabel, mealLabel } from '@/lib/labels';
import { budgetStatus, dishOf, slotCost, swapOptions } from '@/lib/plan';
import { colors, layout, radius, spacing, tabularNums, tap, typography } from '@/theme';

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const { plan, budget, ownedSet, equipmentSet, build, swap } = usePlan();
  const [editing, setEditing] = useState<{ day: number; meal: number } | null>(null);
  const [swapQuery, setSwapQuery] = useState('');
  const [swapSearchFocused, setSwapSearchFocused] = useState(false);

  const allSwapOptions = useMemo(() => {
    if (!plan || !editing) return [];
    return swapOptions(plan, editing.day, editing.meal, ownedSet, equipmentSet);
  }, [plan, editing, ownedSet, equipmentSet]);

  const filteredSwapOptions = useMemo(() => {
    const q = swapQuery.trim().toLowerCase();
    if (!q) return allSwapOptions;
    return allSwapOptions.filter((item) => item.dish.name.toLowerCase().includes(q));
  }, [allSwapOptions, swapQuery]);

  if (!plan) {
    return (
      <EmptyState
        title="No meal plan yet"
        message="Pick your budget, days, and meals first to build a meal plan."
        actionLabel="Start planning"
        onAction={() => router.replace('/')}
      />
    );
  }

  const status = budgetStatus(plan, budget, ownedSet);
  const closeSwapModal = () => {
    setEditing(null);
    setSwapQuery('');
    setSwapSearchFocused(false);
  };

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Card style={styles.summary}>
            <View style={styles.summaryTop}>
              <View style={styles.summaryTotalWrap}>
                <Text style={styles.summaryOverline}>ESTIMATED PLAN TOTAL</Text>
                <Text style={styles.summaryHero}>{peso(status.total)}</Text>
                <Text style={styles.summarySub}>
                  of {peso(status.budget)} budget · {plan.people}{' '}
                  {plan.people === 1 ? 'person' : 'people'}
                </Text>
              </View>
              <Badge
                label={status.over ? 'Over budget' : 'Within budget'}
                tone={status.over ? 'danger' : 'sage'}
              />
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

            <View style={styles.summaryFooter}>
              <Text style={[styles.remaining, status.over && styles.remainingOver]}>
                {status.over
                  ? `Over by ${peso(Math.abs(status.remaining))}`
                  : `${peso(status.remaining)} remaining`}
              </Text>
              {status.saved > 0.01 ? (
                <Badge label={`Saved ${peso(status.saved)}`} tone="sage" />
              ) : null}
            </View>
          </Card>

          {plan.grid.map((row, day) => {
            const dayTotal = row.reduce(
              (sum, _name, meal) => sum + slotCost(dishOf(plan, day, meal), plan.people, ownedSet),
              0,
            );
            return (
              <Card key={day} style={styles.dayCard}>
                <View style={styles.dayHeader}>
                  <Badge label={dayLabel(day)} tone="brand" />
                  <Text style={styles.dayTotal}>{peso(dayTotal)}</Text>
                </View>

                {row.map((_name, meal) => {
                  const dish = dishOf(plan, day, meal);
                  const cost = slotCost(dish, plan.people, ownedSet);
                  const image = getDishImage(dish.name);
                  return (
                    <View
                      key={meal}
                      style={[styles.mealRow, meal === 0 && styles.mealRowFirst]}
                    >
                      <InteractivePressable
                        accessibilityRole="button"
                        accessibilityLabel={`${mealLabel(meal, plan.mealsPerDay)}: ${dish.name}, ${peso(
                          cost,
                        )}. Tap to swap.`}
                        onPress={() => setEditing({ day, meal })}
                        containerStyle={styles.mealMainWrap}
                        style={({ hovered }) => [
                          styles.mealMain,
                          hovered && styles.mealMainHover,
                        ]}
                      >
                        <View style={styles.thumb}>
                          {image ? (
                            <Image source={image} style={styles.thumbImage} resizeMode="cover" />
                          ) : (
                            <Text style={styles.thumbFallback}>{dish.name[0]}</Text>
                          )}
                        </View>

                        <View style={styles.mealText}>
                        <Text style={styles.mealLabel}>
                          {mealLabel(meal, plan.mealsPerDay)}
                        </Text>
                        <Text style={styles.dishName} numberOfLines={2}>
                          {dish.name}
                        </Text>
                        <Text style={styles.meta}>
                          {duration(dish.cookMinutes)} · {dish.equipment} · Tap to swap
                        </Text>
                        </View>
                      </InteractivePressable>

                      <View style={styles.mealRight}>
                        <Text style={styles.cost}>{peso(cost)}</Text>
                        <InteractivePressable
                          hitSlop={4}
                          accessibilityRole="link"
                          accessibilityLabel={`${dish.name} recipe`}
                          onPress={() =>
                            router.push({ pathname: '/dish/[name]', params: { name: dish.name } })
                          }
                          style={({ hovered }) => [
                            styles.recipeBtn,
                            hovered && styles.recipeBtnHover,
                          ]}
                        >
                          <Text style={styles.recipeBtnText}>Recipe</Text>
                        </InteractivePressable>
                      </View>
                    </View>
                  );
                })}
              </Card>
            );
          })}

          <View style={styles.planActions}>
            <View style={styles.quickActions}>
              <InteractivePressable
                accessibilityRole="button"
                accessibilityLabel="Open shopping list"
                onPress={() => router.push('/shopping')}
                style={({ hovered }) => [styles.actionButton, hovered && styles.actionButtonHover]}
              >
                <MaterialCommunityIcons name="cart-outline" size={21} color={colors.brand} />
                <Text style={styles.actionButtonText}>Shopping list</Text>
              </InteractivePressable>
              <InteractivePressable
                accessibilityRole="button"
                accessibilityLabel="Shuffle meal plan"
                onPress={() => build()}
                style={({ hovered }) => [styles.actionButton, hovered && styles.actionButtonHover]}
              >
                <MaterialCommunityIcons name="shuffle-variant" size={21} color={colors.brand} />
                <Text style={styles.actionButtonText}>Shuffle</Text>
              </InteractivePressable>
            </View>
            <InteractivePressable
              accessibilityRole="button"
              accessibilityLabel="Save meal plan and return to dashboard"
              onPress={() => router.replace('/')}
              style={styles.savePlanButton}
            >
              <MaterialCommunityIcons name="content-save-check-outline" size={22} color={colors.onAccent} />
              <Text style={styles.savePlanText}>Save plan</Text>
            </InteractivePressable>
          </View>

        </View>
      </ScrollView>

      <BottomNav active="plan" />

      {editing ? (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={closeSwapModal}
        >
          <View style={styles.backdrop}>
            <Pressable
              style={styles.backdropFill}
              accessibilityLabel="Close the list"
              onPress={closeSwapModal}
            />
            <View
              style={[
                styles.sheet,
                { paddingBottom: Math.max(insets.bottom, spacing.lg) },
              ]}
            >
              <View style={styles.sheetHeader}>
                <View style={styles.sheetTitleWrap}>
                  <Text style={styles.sheetOverline}>
                    {dayLabel(editing.day)} · {mealLabel(editing.meal, plan.mealsPerDay)}
                  </Text>
                  <Text style={styles.sheetTitle}>Choose another dish</Text>
                </View>
                <Button
                  label="Close"
                  variant="secondary"
                  size="md"
                  onPress={closeSwapModal}
                />
              </View>

              <View
                style={[styles.swapSearchWrap, swapSearchFocused && styles.swapSearchFocused]}
              >
                <TextInput
                  style={styles.swapSearch}
                  value={swapQuery}
                  onChangeText={setSwapQuery}
                  onFocus={() => setSwapSearchFocused(true)}
                  onBlur={() => setSwapSearchFocused(false)}
                  placeholder="Filter dishes..."
                  placeholderTextColor={colors.muted}
                  autoCorrect={false}
                  accessibilityLabel="Filter dishes"
                />
                {swapQuery.length > 0 ? (
                  <Button
                    label="Clear"
                    variant="ghost"
                    size="md"
                    onPress={() => setSwapQuery('')}
                  />
                ) : null}
              </View>

              <Divider style={styles.sheetDivider} />

              <FlatList
                data={filteredSwapOptions}
                keyExtractor={(item) => item.dish.name}
                initialNumToRender={12}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  <View style={styles.emptySwapWrap}>
                    <StateBanner
                      title="No matching dishes"
                      message={`No dishes match "${swapQuery}".`}
                      actionLabel="Clear filter"
                      onAction={() => setSwapQuery('')}
                    />
                  </View>
                }
                renderItem={({ item }) => (
                  <InteractivePressable
                    accessibilityRole="button"
                    accessibilityLabel={`${item.dish.name}, ${peso(item.cost)}`}
                    onPress={() => {
                      swap(editing.day, editing.meal, item.dish.name);
                      closeSwapModal();
                    }}
                    style={({ hovered }) => [
                      styles.option,
                      hovered && !item.isCurrent && styles.optionHover,
                      item.isCurrent && styles.optionCurrent,
                    ]}
                  >
                    <View style={styles.optionText}>
                      <View style={styles.optionNameRow}>
                        <Text style={styles.optionName}>{item.dish.name}</Text>
                        {item.isCurrent ? <Badge label="Current" tone="brand" /> : null}
                      </View>
                      <Text style={styles.optionMeta}>
                        {duration(item.dish.cookMinutes)} · {item.dish.equipment}
                      </Text>
                    </View>
                    <View style={styles.optionRight}>
                      <Text style={styles.cost}>{peso(item.cost)}</Text>
                      {item.isCurrent || Math.abs(item.delta) < 0.01 ? null : (
                        <Badge
                          label={item.delta > 0 ? `+${peso(item.delta)}` : peso(item.delta)}
                          tone={item.delta > 0 ? 'danger' : 'sage'}
                        />
                      )}
                    </View>
                  </InteractivePressable>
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
    gap: spacing.md,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  summaryTotalWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  summaryOverline: {
    ...typography.overline,
    color: colors.muted,
  },
  summaryHero: {
    ...typography.display,
    color: colors.text,
    ...tabularNums,
  },
  summarySub: {
    ...typography.caption,
    color: colors.textSecondary,
    ...tabularNums,
  },
  track: {
    height: 6,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.xs,
    backgroundColor: colors.sage,
  },
  fillOver: {
    backgroundColor: colors.danger,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  remaining: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.sageDark,
    ...tabularNums,
  },
  remainingOver: {
    color: colors.danger,
  },
  planActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    minHeight: tap.minHeight + 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  actionButtonHover: {
    backgroundColor: colors.surfaceHover,
  },
  actionButtonText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '700',
  },
  savePlanButton: {
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  savePlanText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.onAccent,
  },
  dayCard: {
    gap: spacing.xs,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  dayTotal: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textSecondary,
    ...tabularNums,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  mealRowFirst: {
    borderTopWidth: 0,
  },
  mealMainWrap: {
    flex: 1,
  },
  mealText: {
    flex: 1,
    gap: 2,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbFallback: {
    ...typography.h3,
    color: colors.muted,
  },
  mealMain: {
    minHeight: tap.minHeight,
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
    gap: 2,
  },
  mealMainHover: {
    backgroundColor: colors.surfaceHover,
  },
  mealLabel: {
    ...typography.overline,
    color: colors.brand,
  },
  dishName: {
    ...typography.h3,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'capitalize',
  },
  mealRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  cost: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
    ...tabularNums,
  },
  recipeBtn: {
    borderWidth: 1,
    borderColor: colors.brand,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.xs,
  },
  recipeBtnHover: {
    backgroundColor: colors.brandHover,
    borderColor: colors.brandHover,
  },
  recipeBtnText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.onAccent,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.backdrop,
  },
  backdropFill: {
    flex: 1,
  },
  sheet: {
    maxHeight: '86%',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sheetTitleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  sheetOverline: {
    ...typography.overline,
    color: colors.brand,
  },
  sheetTitle: {
    ...typography.h2,
    color: colors.text,
  },
  swapSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  swapSearchFocused: {
    borderWidth: 2,
    borderColor: colors.focusRing,
  },
  swapSearch: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    minHeight: 40,
  },
  sheetDivider: {
    marginVertical: 0,
    marginBottom: spacing.xs,
  },
  emptySwapWrap: {
    paddingVertical: spacing.lg,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderRadius: radius.xs,
    gap: spacing.md,
  },
  optionHover: {
    backgroundColor: colors.surfaceHover,
  },
  optionCurrent: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionName: {
    ...typography.h3,
    color: colors.text,
  },
  optionMeta: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'capitalize',
  },
  optionRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
