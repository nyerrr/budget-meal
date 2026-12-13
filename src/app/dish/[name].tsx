import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Divider } from '@/components/ui';
import { DISH_BY_NAME } from '@/data/dishes';
import { duration, peso } from '@/lib/format';
import { colors, radius, spacing } from '@/theme';

export default function DishScreen() {
  const params = useLocalSearchParams<{ name?: string | string[] }>();
  const raw = Array.isArray(params.name) ? params.name[0] : params.name;
  const name = raw ? decodeURIComponent(raw) : '';
  const dish = DISH_BY_NAME[name];

  if (!dish) {
    return (
      <View style={styles.empty}>
        <Stack.Screen options={{ title: 'Dish' }} />
        <Text style={styles.emptyTitle}>Hindi mahanap</Text>
        <Text style={styles.emptyText}>Wala sa listahan ang “{name}”.</Text>
      </View>
    );
  }

  const riceCost = dish.withRicePerServing - dish.costPerServing;

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Stack.Screen options={{ title: dish.name }} />

      <Card>
        <Text style={styles.dishName}>{dish.name}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Lutuin</Text>
            <Text style={styles.metaValue}>{duration(dish.cookMinutes)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Kagamitan</Text>
            <Text style={styles.metaValue}>{dish.equipment}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Serving</Text>
            <Text style={styles.metaValue}>{dish.servings}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Bigas</Text>
            <Text style={styles.metaValue}>
              {dish.ricePerServing > 0 ? `${dish.ricePerServing} g` : 'wala'}
            </Text>
          </View>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Sangkap</Text>
      <Card style={styles.ingredientsCard}>
        {dish.ingredients.map((ingredient, index) => (
          <View
            key={`${ingredient.name}-${ingredient.unit}`}
            style={[styles.item, index === dish.ingredients.length - 1 && styles.itemLast]}
          >
            <View style={styles.itemText}>
              <Text style={styles.itemName}>{ingredient.name}</Text>
              <Text style={styles.itemQty}>
                {ingredient.qty} {ingredient.unit}
              </Text>
            </View>
            <Text style={styles.itemCost}>{peso(ingredient.cost)}</Text>
          </View>
        ))}
      </Card>

      <Card style={styles.costCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Buong recipe ({dish.servings} serving)</Text>
          <Text style={styles.summaryValue}>{peso(dish.dishCost)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bawat serving</Text>
          <Text style={styles.summaryValue}>{peso(dish.costPerServing)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Bigas kada serving</Text>
          <Text style={styles.summaryValue}>{peso(riceCost)}</Text>
        </View>
        <Divider />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Bawat serving, may kanin</Text>
          <Text style={styles.totalValue}>{peso(dish.withRicePerServing)}</Text>
        </View>
      </Card>

      <Text style={styles.footnote}>
        Presyo base sa palengke estimates sa meal-data. I-edit ang CSV at patakbuhin ang
        build-data.mjs para i-update.
      </Text>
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
    gap: spacing.sm,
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
  dishName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metaItem: {
    flexGrow: 1,
    minWidth: 72,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    gap: 2,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.muted,
  },
  metaValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  ingredientsCard: {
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
  costCard: {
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
    flex: 1,
    fontSize: 15,
    color: colors.brandDark,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.brandDark,
  },
  totalLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.brandDark,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brandDark,
  },
  footnote: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
