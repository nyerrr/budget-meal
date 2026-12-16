import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Badge, Card, Checkbox, InteractivePressable, StateBanner } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { DISHES } from '@/data/dishes';
import { colors, radius, spacing, tabularNums, tap, typography } from '@/theme';

const EQUIPMENT_OPTIONS = [
  {
    name: 'pot',
    label: 'Pot / kaldero',
    hint: 'For soups, stews, boiling, lugaw',
  },
  {
    name: 'pan',
    label: 'Pan / kawali',
    hint: 'For stir-fry, fried dishes, torta',
  },
] as const;

export default function EquipmentScreen() {
  const { ownedEquipment, toggleEquipment } = usePlan();
  const selected = new Set(ownedEquipment);
  const canCook = DISHES.filter((dish) => selected.has(dish.equipment)).length;
  const ratio = DISHES.length > 0 ? canCook / DISHES.length : 0;
  const hasNone = selected.size === 0;

  return (
    <StepScreen
      step={4}
      title="What cooking equipment do you have?"
      hint="We'll only suggest dishes you can actually cook."
      actionLabel="Next"
      actionDisabled={hasNone}
      onAction={() => router.push('/meals')}
    >
      <View style={styles.list}>
        {EQUIPMENT_OPTIONS.map((option) => {
          const active = selected.has(option.name);
          const count = DISHES.filter((dish) => dish.equipment === option.name).length;
          return (
            <InteractivePressable
              key={option.name}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${option.label}, ${count} dishes`}
              onPress={() => toggleEquipment(option.name)}
              style={({ hovered }) => [
                styles.row,
                hovered && !active && styles.rowHover,
                active && styles.rowActive,
              ]}
            >
              <Checkbox checked={active} />

              <View style={styles.text}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>{option.label}</Text>
                  <Badge label={`${count} dishes`} tone={active ? 'brand' : 'neutral'} />
                </View>
                <Text style={styles.hint}>{option.hint}</Text>
              </View>
            </InteractivePressable>
          );
        })}
      </View>

      {hasNone ? (
        <StateBanner
          tone="error"
          title="Select at least one option"
          message="Choose pot, pan, or both so the planner can match compatible recipes."
        />
      ) : (
        <Card variant="muted" style={styles.coverageCard}>
          <View style={styles.coverageTop}>
            <Text style={styles.coverageLabel}>Available recipes</Text>
            <Text style={styles.coverageValue}>
              {canCook} of {DISHES.length}
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
          </View>
          <Text style={styles.coverageHint}>
            Every dish in your plan will match your kitchen setup.
          </Text>
        </Card>
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: tap.minHeight + 24,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  rowHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  rowActive: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSoft,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  label: {
    ...typography.h3,
    color: colors.text,
  },
  hint: {
    ...typography.body,
    color: colors.textSecondary,
  },
  coverageCard: {
    gap: spacing.sm,
  },
  coverageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coverageLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
  },
  coverageValue: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    ...tabularNums,
  },
  track: {
    height: 6,
    borderRadius: radius.xs,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.xs,
    backgroundColor: colors.brand,
  },
  coverageHint: {
    ...typography.caption,
    color: colors.muted,
  },
});
