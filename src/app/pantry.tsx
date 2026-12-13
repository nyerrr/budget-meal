import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StepProgress } from '@/components/step';
import { Button, Card } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { INGREDIENTS, INGREDIENTS_BY_CATEGORY, type IngredientMeta } from '@/data/dishes';
import { peso } from '@/lib/format';
import { EMPTY_PANTRY, planTotal } from '@/lib/plan';
import { colors, radius, spacing, tap } from '@/theme';

/** Staples most households already have — one tap instead of scrolling. */
const QUICK_PICKS = [
  'garlic',
  'onion',
  'cooking oil',
  'salt',
  'soy sauce',
  'vinegar',
  'sugar',
  'rice',
  'ginger',
  'tomato',
];

/** English display names for the CSV category keys. */
const CATEGORY_LABELS: Record<string, string> = {
  Rekado: 'Seasonings',
  Bigas: 'Rice',
  Gulay: 'Vegetables',
  Karne: 'Meat',
  Isda: 'Fish',
  Canned: 'Canned goods',
  'Dry goods': 'Dry goods',
  'Iba pa': 'Other',
};

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function PantryScreen() {
  const { owned, ownedSet, plan, toggleOwned, clearOwned, build } = usePlan();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const editing = edit === '1';
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () => (q ? INGREDIENTS.filter((item) => item.name.toLowerCase().includes(q)) : null),
    [q],
  );

  const savings = plan ? planTotal(plan, EMPTY_PANTRY) - planTotal(plan, ownedSet) : 0;

  const primaryAction = () => {
    if (editing) {
      router.back();
      return;
    }
    build();
    router.push('/plan');
  };

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        {editing ? null : <StepProgress step={5} />}

        <Text style={styles.intro}>
          Tick the ingredients you already have at home so you don’t pay for them twice. The plan
          costs less as a result.
        </Text>

        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder="Search ingredients"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          accessibilityLabel="Search ingredients"
        />

        {results ? (
          <Card style={styles.groupCard}>
            {results.length === 0 ? (
              <Text style={styles.emptyResult}>No match for “{query}”.</Text>
            ) : (
              results.map((item, index) => (
                <Row
                  key={item.name}
                  item={item}
                  owned={ownedSet.has(item.name)}
                  last={index === results.length - 1}
                  onToggle={() => toggleOwned(item.name)}
                />
              ))
            )}
          </Card>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Common in the kitchen</Text>
            <View style={styles.quickRow}>
              {QUICK_PICKS.map((name) => (
                <QuickPick
                  key={name}
                  label={titleCase(name)}
                  active={ownedSet.has(name)}
                  onPress={() => toggleOwned(name)}
                />
              ))}
            </View>

            {INGREDIENTS_BY_CATEGORY.map((group) => (
              <View key={group.category} style={styles.group}>
                <Text style={styles.sectionTitle}>{CATEGORY_LABELS[group.category] ?? group.category}</Text>
                <Card style={styles.groupCard}>
                  {group.items.map((item, index) => (
                    <Row
                      key={item.name}
                      item={item}
                      owned={ownedSet.has(item.name)}
                      last={index === group.items.length - 1}
                      onToggle={() => toggleOwned(item.name)}
                    />
                  ))}
                </Card>
              </View>
            ))}
          </>
        )}

        {owned.length > 0 ? (
          <Pressable onPress={clearOwned} accessibilityRole="button" style={styles.clear}>
            <Text style={styles.clearText}>Clear all ({owned.length})</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {owned.length === 0
            ? 'Nothing selected yet'
            : `${owned.length} ${owned.length === 1 ? 'ingredient' : 'ingredients'} already at home`}
          {savings > 0.01 ? ` · saves ${peso(savings)}` : ''}
        </Text>
        <Button label={editing ? 'Back to the list' : 'Build my plan'} onPress={primaryAction} />
      </View>
    </View>
  );
}

function Row({
  item,
  owned,
  last,
  onToggle,
}: {
  item: IngredientMeta;
  owned: boolean;
  last: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: owned }}
      accessibilityLabel={`${item.name}, ${peso(item.price)} per ${item.soldAs}`}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        last && styles.rowLast,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.checkbox, owned && styles.checkboxOn]}>
        {owned ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowName}>{titleCase(item.name)}</Text>
        <Text style={styles.rowMeta}>{item.soldAs}</Text>
      </View>
      <Text style={styles.rowPrice}>{peso(item.price)}</Text>
    </Pressable>
  );
}

function QuickPick({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pick,
        active && styles.pickActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.pickText, active && styles.pickTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  intro: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  search: {
    minHeight: tap.minHeight,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.muted,
    marginTop: spacing.sm,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pick: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  pickActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  pickText: {
    fontSize: 14,
    color: colors.text,
  },
  pickTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  group: {
    gap: spacing.xs,
  },
  groupCard: {
    paddingVertical: 0,
    paddingHorizontal: spacing.lg,
  },
  emptyResult: {
    paddingVertical: spacing.lg,
    color: colors.muted,
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 8,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowText: {
    flex: 1,
    gap: 1,
  },
  rowName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  rowMeta: {
    fontSize: 13,
    color: colors.muted,
  },
  rowPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.7,
  },
  clear: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  clearText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.danger,
  },
  footer: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  footerText: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
});
