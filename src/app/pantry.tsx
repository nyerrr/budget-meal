import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '@/components/bottom-nav';
import { StepProgress } from '@/components/step';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  InteractivePressable,
  StateBanner,
} from '@/components/ui';
import { usePlan } from '@/context/plan';
import { INGREDIENTS, INGREDIENTS_BY_CATEGORY, type IngredientMeta } from '@/data/dishes';
import { peso } from '@/lib/format';
import { EMPTY_PANTRY, planTotal } from '@/lib/plan';
import { colors, layout, radius, spacing, tabularNums, tap, typography } from '@/theme';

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
  const insets = useSafeAreaInsets();
  const { owned, ownedSet, plan, toggleOwned, clearOwned, build } = usePlan();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const editing = edit === '1';
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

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
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {editing ? null : <StepProgress step={6} />}

          <View style={styles.heading}>
            <Text style={styles.title}>What&apos;s already in your pantry?</Text>
            <Text style={styles.intro}>
              Tick ingredients you already have at home so you don&apos;t pay for them twice.
            </Text>
          </View>

          <View style={[styles.searchWrap, searchFocused && styles.searchWrapFocused]}>
            <TextInput
              style={styles.search}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search ingredients (e.g. garlic, egg)"
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              accessibilityLabel="Search ingredients"
            />
            {query.length > 0 ? (
              <Button
                label="Clear"
                variant="ghost"
                size="md"
                onPress={() => setQuery('')}
              />
            ) : null}
          </View>

          {results ? (
            results.length === 0 ? (
              <StateBanner
                title="No matching ingredients"
                message={`No ingredient matches "${query}".`}
                actionLabel="Clear search"
                onAction={() => setQuery('')}
              />
            ) : (
              <Card style={styles.groupCard}>
                {results.map((item, index) => (
                  <Row
                    key={item.name}
                    item={item}
                    owned={ownedSet.has(item.name)}
                    last={index === results.length - 1}
                    onToggle={() => toggleOwned(item.name)}
                  />
                ))}
              </Card>
            )
          ) : (
            <>
              <View style={styles.sectionBlock}>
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
              </View>

              {INGREDIENTS_BY_CATEGORY.map((group) => {
                const selectedCount = group.items.filter((i) => ownedSet.has(i.name)).length;
                return (
                  <View key={group.category} style={styles.sectionBlock}>
                    <View style={styles.categoryHeader}>
                      <Text style={styles.sectionTitle}>
                        {CATEGORY_LABELS[group.category] ?? group.category}
                      </Text>
                      {selectedCount > 0 ? (
                        <Badge label={`${selectedCount} at home`} tone="sage" />
                      ) : null}
                    </View>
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
                );
              })}
            </>
          )}

          {owned.length > 0 ? (
            <View style={styles.clearRow}>
              <Button
                label={`Clear all selected (${owned.length})`}
                variant="ghost"
                size="md"
                onPress={clearOwned}
              />
            </View>
          ) : null}

          {editing ? (
            <View style={styles.editSummary}>
              <Text style={styles.footerText}>
                {owned.length === 0
                  ? 'Nothing selected yet'
                  : `${owned.length} ${owned.length === 1 ? 'item' : 'items'} at home`}
              </Text>
              {savings > 0.01 ? <Badge label={`Saves ${peso(savings)}`} tone="sage" /> : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      {editing ? (
        <BottomNav active="pantry" />
      ) : (
        <View
          style={[styles.footerWrap, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}
        >
          <View style={styles.footerInner}>
            <View style={styles.footerMetaRow}>
              <Text style={styles.footerText}>
                {owned.length === 0
                  ? 'Nothing selected yet'
                  : `${owned.length} ${owned.length === 1 ? 'item' : 'items'} at home`}
              </Text>
              {savings > 0.01 ? <Badge label={`Saves ${peso(savings)}`} tone="sage" /> : null}
            </View>
            <Button label="Build my plan" onPress={primaryAction} />
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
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
    <InteractivePressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: owned }}
      accessibilityLabel={`${item.name}, ${peso(item.price)} per ${item.soldAs}`}
      onPress={onToggle}
      style={({ hovered }) => [
        styles.row,
        hovered && styles.rowHover,
        last && styles.rowLast,
      ]}
    >
      <Checkbox checked={owned} tone="sage" />
      <View style={styles.rowText}>
        <Text style={styles.rowName}>{titleCase(item.name)}</Text>
        <Text style={styles.rowMeta}>{item.soldAs}</Text>
      </View>
      <Text style={styles.rowPrice}>{peso(item.price)}</Text>
    </InteractivePressable>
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
    <InteractivePressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={({ hovered }) => [
        styles.pick,
        hovered && !active && styles.pickHover,
        active && styles.pickActive,
        active && hovered && styles.pickActiveHover,
      ]}
    >
      <Text style={[styles.pickText, active && styles.pickTextActive]}>
        {active ? `✓ ${label}` : label}
      </Text>
    </InteractivePressable>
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
    paddingBottom: spacing.xxl,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.lg,
  },
  heading: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  intro: {
    ...typography.body,
    color: colors.textSecondary,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  searchWrapFocused: {
    borderWidth: 2,
    borderColor: colors.focusRing,
  },
  search: {
    flex: 1,
    minHeight: 44,
    ...typography.body,
    color: colors.text,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.overline,
    color: colors.muted,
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
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pickHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  pickActive: {
    backgroundColor: colors.surface,
    borderColor: colors.sage,
  },
  pickActiveHover: {
    backgroundColor: colors.surface,
    borderColor: colors.sageHover,
  },
  pickText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
  },
  pickTextActive: {
    color: colors.sage,
    fontWeight: '700',
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  rowHover: {
    backgroundColor: colors.surfaceHover,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    ...typography.h3,
    color: colors.text,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.muted,
  },
  rowPrice: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    ...tabularNums,
  },
  clearRow: {
    alignItems: 'center',
  },
  editSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  footerWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  footerInner: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.sm,
  },
  footerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 24,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
