import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Card, Divider, EmptyState, SectionHeader } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { DISH_BY_NAME } from '@/data/dishes';
import { getDishImage } from '@/lib/dish-meta';
import { duration, peso, quantity } from '@/lib/format';
import { servingCost } from '@/lib/plan';
import { colors, layout, radius, spacing, tabularNums, typography } from '@/theme';

export default function DishScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ name?: string | string[] }>();
  const { ownedSet } = usePlan();
  const raw = Array.isArray(params.name) ? params.name[0] : params.name;
  const name = raw ? decodeURIComponent(raw) : '';
  const dish = DISH_BY_NAME[name];

  if (!dish) {
    return (
      <View style={styles.flex}>
        <Stack.Screen options={{ title: 'Dish' }} />
        <EmptyState
          title="Dish not found"
          message={`“${name}” isn’t in the recipe list.`}
          actionLabel="Go home"
          onAction={() => router.replace('/')}
        />
      </View>
    );
  }

  const riceCost = dish.withRicePerServing - dish.costPerServing;
  const effective = servingCost(dish, ownedSet);
  const saved = Math.round((dish.withRicePerServing - effective) * 100) / 100;
  const image = getDishImage(dish.name);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ title: dish.name }} />

      <View style={styles.container}>
        <Card style={styles.heroCard}>
          {image ? (
            <View style={styles.mediaBanner}>
              <Image source={image} style={styles.heroImage} resizeMode="cover" />
              <View style={styles.mediaScrim} />
              <Text style={styles.mediaTitle}>{dish.name}</Text>
            </View>
          ) : null}

          <View style={styles.heroBody}>
            <View style={styles.heroHeaderRow}>
              {image ? null : <Text style={styles.dishName}>{dish.name}</Text>}
              <Badge label={`${peso(effective)} / serving`} tone="brand" />
            </View>

            <View style={styles.metaGrid}>
              <MetaCell label="Cook time" value={duration(dish.cookMinutes)} />
              <MetaCell label="Equipment" value={dish.equipment} />
              <MetaCell label="Yield" value={`${dish.servings} servings`} />
              <MetaCell
                label="Side rice"
                value={dish.ricePerServing > 0 ? `${dish.ricePerServing} g` : 'None'}
              />
            </View>
          </View>
        </Card>

        <SectionHeader
          title="Ingredients"
          right={<Badge label={`${dish.ingredients.length} items`} tone="neutral" />}
        />

        <Card style={styles.ingredientsCard}>
          {dish.ingredients.map((ingredient, index) => {
            const owned = ownedSet.has(ingredient.name);
            return (
              <View
                key={`${ingredient.name}-${ingredient.unit}`}
                style={[styles.item, index === dish.ingredients.length - 1 && styles.itemLast]}
              >
                <View style={styles.itemText}>
                  <View style={styles.itemNameRow}>
                    <Text style={[styles.itemName, owned && styles.ownedText]}>
                      {ingredient.name}
                    </Text>
                    {owned ? <Badge label="In pantry" tone="sage" /> : null}
                  </View>
                  <Text style={styles.itemQty}>
                    {quantity(ingredient.qty)} {ingredient.unit}
                  </Text>
                </View>
                <Text style={[styles.itemCost, owned && styles.ownedCost]}>
                  {peso(ingredient.cost)}
                </Text>
              </View>
            );
          })}
        </Card>

        {dish.steps.length > 0 ? (
          <>
            <SectionHeader title="How to cook" hint="Step-by-step instructions" />
            <Card style={styles.stepsCard}>
              {dish.steps.map((step, index) => (
                <View
                  key={index}
                  style={[styles.step, index === dish.steps.length - 1 && styles.stepLast]}
                >
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </Card>
          </>
        ) : null}

        <SectionHeader title="Cost breakdown" />
        <Card style={styles.costCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Full recipe ({dish.servings} servings)</Text>
            <Text style={styles.summaryValue}>{peso(dish.dishCost)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Per serving (ulam only)</Text>
            <Text style={styles.summaryValue}>{peso(dish.costPerServing)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Side rice per serving</Text>
            <Text style={styles.summaryValue}>{peso(riceCost)}</Text>
          </View>
          {saved > 0.01 ? (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Saved from your pantry</Text>
              <Text style={styles.savedValue}>−{peso(saved)}</Text>
            </View>
          ) : null}
          <Divider style={styles.costDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Your cost per serving</Text>
            <Text style={styles.totalValue}>{peso(effective)}</Text>
          </View>
        </Card>

        <Text style={styles.footnote}>
          Prices are market estimates in meal-data. Edit the CSV and run build-data.mjs to update
          them.
        </Text>
      </View>
    </ScrollView>
  );
}

function MetaCell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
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
  heroCard: {
    padding: 0,
    overflow: 'hidden',
  },
  mediaBanner: {
    height: 176,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    justifyContent: 'flex-end',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  mediaScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  mediaTitle: {
    ...typography.h1,
    color: colors.onAccent,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  heroBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroHeaderRow: {
    gap: spacing.sm,
  },
  dishName: {
    ...typography.h1,
    color: colors.text,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaItem: {
    flexGrow: 1,
    minWidth: '45%',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  metaLabel: {
    ...typography.overline,
    color: colors.muted,
  },
  metaValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'capitalize',
    ...tabularNums,
  },
  ingredientsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  stepsCard: {
    gap: spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepLast: {
    paddingBottom: 0,
    borderBottomWidth: 0,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumberText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    ...tabularNums,
  },
  stepText: {
    flex: 1,
    ...typography.body,
    color: colors.text,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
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
  itemNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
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
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    ...tabularNums,
  },
  ownedText: {
    color: colors.textSecondary,
  },
  ownedCost: {
    color: colors.muted,
    textDecorationLine: 'line-through',
  },
  savedValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.sage,
    ...tabularNums,
  },
  costCard: {
    gap: spacing.sm,
  },
  costDivider: {
    marginVertical: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  summaryLabel: {
    flex: 1,
    ...typography.body,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    ...tabularNums,
  },
  totalLabel: {
    flex: 1,
    ...typography.h3,
    color: colors.text,
  },
  totalValue: {
    ...typography.h2,
    color: colors.text,
    ...tabularNums,
  },
  footnote: {
    ...typography.caption,
    color: colors.muted,
  },
});
