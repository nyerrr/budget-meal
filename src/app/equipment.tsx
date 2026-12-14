import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { usePlan } from '@/context/plan';
import { DISHES } from '@/data/dishes';
import { colors, radius, spacing, tap } from '@/theme';

const EQUIPMENT_OPTIONS = [
  {
    name: 'pot',
    label: 'Pot',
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

  return (
    <StepScreen
      step={4}
      title="What cooking equipment do you have?"
      hint="We’ll only suggest dishes you can actually cook."
      actionLabel="Next"
      actionDisabled={selected.size === 0}
      onAction={() => router.push('/meals')}
    >
      <View style={styles.list}>
        {EQUIPMENT_OPTIONS.map((option) => {
          const active = selected.has(option.name);
          const count = DISHES.filter((dish) => dish.equipment === option.name).length;
          return (
            <Pressable
              key={option.name}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${option.label}, ${count} dishes`}
              onPress={() => toggleEquipment(option.name)}
              style={({ pressed }) => [
                styles.row,
                active && styles.rowActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.checkbox, active && styles.checkboxOn]}>
                {active ? <Text style={styles.checkmark}>✓</Text> : null}
              </View>
              <View style={styles.text}>
                <Text style={styles.label}>{option.label}</Text>
                <Text style={styles.hint}>{option.hint}</Text>
              </View>
              <Text style={styles.count}>{count} dishes</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.note}>
        {selected.size === 0
          ? 'Pick at least one so we know what you can cook.'
          : `${canCook} of ${DISHES.length} dishes match what you have.`}
      </Text>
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
    minHeight: tap.minHeight + 20,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    gap: spacing.md,
  },
  rowActive: {
    borderColor: colors.brand,
    backgroundColor: colors.brandSoft,
  },
  pressed: {
    opacity: 0.75,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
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
  text: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    fontSize: 14,
    lineHeight: 19,
    color: colors.muted,
  },
  count: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
