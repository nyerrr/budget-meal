import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { usePlan } from '@/context/plan';
import { pesoShort } from '@/lib/format';
import { colors } from '@/theme';

const PRESETS = [500, 1000, 1500, 2000];
const STEP = 100; // the − and + buttons
const MAX = 99999;

// TODO: take these from the planner (cheapest balanced meal per serving).
// Placeholder numbers from the sample price sheet.
const CHEAPEST_MEAL = 25;

const money = (n: number) => pesoShort(n);

type Tier = { label: string; note: string; fg: string; bg: string; fill: number };

function tierFor(perMeal: number): Tier {
  const fill = Math.min(1, Math.max(0.08, perMeal / 80));
  if (perMeal < CHEAPEST_MEAL) {
    return {
      label: 'Too low',
      note: 'Not enough for a balanced meal every time. Try fewer days or meals, or raise the budget.',
      fg: colors.danger,
      bg: colors.dangerSoft,
      fill,
    };
  }
  if (perMeal < 40) {
    return {
      label: 'Tight',
      note: 'Doable with the cheapest dishes, like ginisang monggo and tortang talong.',
      fg: colors.warning,
      bg: colors.warningSoft,
      fill,
    };
  }
  if (perMeal < 65) {
    return {
      label: 'Comfortable',
      note: 'Room for fish and chicken dishes, with some variety.',
      fg: colors.sage,
      bg: colors.sageSoft,
      fill,
    };
  }
  return {
    label: 'Plenty',
    note: 'You can cover most dishes, even pork sinigang.',
    fg: '#067647',
    bg: '#DCFAE6',
    fill,
  };
}

export default function BudgetScreen() {
  const { budget, days, mealsPerDay, people, setBudget } = usePlan();
  const [focused, setFocused] = useState(false);

  const meals = days * mealsPerDay;
  const isInvalid = budget === 0;
  const perDay = budget / days;
  const perMeal = meals * people > 0 ? budget / (meals * people) : 0;
  const tier = tierFor(perMeal);

  return (
    <StepScreen
      step={1}
      title="How much is your budget?"
      hint="This covers all the meals you're planning, not just one meal."
      actionLabel="Next"
      actionDisabled={isInvalid}
      onAction={() => router.push('/people')}
    >
      <View style={s.stack}>
        <View style={s.hero}>
          <Text style={s.heroLabel}>Total budget</Text>

          <View style={s.amountRow}>
            <Round
              label="−"
              hint={`Lower the budget by ${STEP} pesos`}
              disabled={budget <= 0}
              onPress={() => setBudget(Math.max(0, budget - STEP))}
            />
            <View style={[s.amountBox, focused && s.amountBoxFocused]}>
              <Text style={s.peso}>₱</Text>
              <TextInput
                style={s.amountInput}
                value={budget > 0 ? String(budget) : ''}
                onChangeText={(t) => setBudget(Number(t.replace(/[^0-9]/g, '').slice(0, 5)) || 0)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                keyboardType="number-pad"
                maxLength={5}
                selectTextOnFocus
                placeholder="0"
                placeholderTextColor="rgba(255,255,255,0.6)"
                selectionColor="rgba(255,255,255,0.45)"
                cursorColor={colors.onAccent}
                accessibilityLabel="Budget in pesos"
              />
            </View>
            <Round
              label="+"
              hint={`Raise the budget by ${STEP} pesos`}
              disabled={budget >= MAX}
              onPress={() => setBudget(Math.min(MAX, budget + STEP))}
            />
          </View>

          <View style={s.divider} />

          <View style={s.stats}>
            <Stat value={isInvalid ? '—' : money(perDay)} label="per day" />
            <View style={s.statLine} />
            <Stat value={isInvalid ? '—' : money(perMeal)} label="per meal each" />
            <View style={s.statLine} />
            <Stat value={String(meals)} label="meals" />
          </View>
        </View>

        <View>
          <Text style={s.caption}>Quick pick</Text>
          <View style={s.presets}>
            {PRESETS.map((value) => {
              const active = budget === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setBudget(value)}
                  style={[s.preset, active && s.presetActive]}
                >
                  <Text style={[s.presetText, active && s.presetTextActive]}>{money(value)}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {isInvalid ? (
          <View style={s.card}>
            <Text style={s.errorTitle}>Enter a budget to continue</Text>
            <Text style={s.note}>Tap a quick pick or type any amount above zero.</Text>
          </View>
        ) : (
          <View style={s.card}>
            <View style={s.meterHead}>
              <Text style={s.meterTitle}>How far will it stretch?</Text>
              <View style={[s.pill, { backgroundColor: tier.bg }]}>
                <Text style={[s.pillText, { color: tier.fg }]}>{tier.label}</Text>
              </View>
            </View>
            <View style={s.track}>
              <View
                style={[s.fill, { width: `${Math.round(tier.fill * 100)}%`, backgroundColor: tier.fg }]}
              />
            </View>
            <Text style={s.note}>{tier.note}</Text>
            <Text style={s.fine}>
              Rough estimate for {days} days, {mealsPerDay} meals a day, {people}{' '}
              {people === 1 ? 'person' : 'people'}. You can change these in the next steps.
            </Text>
          </View>
        )}
      </View>
    </StepScreen>
  );
}

function Round({
  label,
  hint,
  disabled,
  onPress,
}: {
  label: string;
  hint: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [s.round, disabled && s.roundDisabled, pressed && s.pressed]}
    >
      <Text style={s.roundText}>{label}</Text>
    </Pressable>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.stat}>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const shadow = Platform.select({
  ios: { shadowColor: '#7A3A10', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 4px 12px rgba(122,58,16,0.08)' } as object,
});

const noOutline = Platform.select({ web: { outlineStyle: 'none' } as object, default: {} });

const s = StyleSheet.create({
  stack: { gap: 20 },
  pressed: { opacity: 0.85 },

  hero: { backgroundColor: colors.brand, borderRadius: 24, padding: 20, gap: 14 },
  heroLabel: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#FFFFFF' },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundDisabled: { opacity: 0.35 },
  roundText: { fontSize: 28, lineHeight: 32, fontWeight: '500', color: '#FFFFFF' },
  amountBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(255,255,255,0.4)',
  },
  amountBoxFocused: { borderBottomColor: '#FFFFFF' },
  peso: { fontSize: 30, lineHeight: 52, fontWeight: '700', color: '#FFFFFF' },
  amountInput: {
    minWidth: 100,
    minHeight: 56,
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1,
    color: '#FFFFFF',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
    padding: 0,
    ...noOutline,
  },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  stats: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  statLabel: { fontSize: 12, lineHeight: 16, color: '#FFFFFF', textAlign: 'center' },
  statLine: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.3)' },

  caption: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  presets: { flexDirection: 'row', gap: 8 },
  preset: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetActive: { backgroundColor: colors.surface, borderColor: colors.brand },
  presetText: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: colors.text },
  presetTextActive: { color: colors.brand },

  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 16, gap: 10, ...shadow },
  meterHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  meterTitle: { flexShrink: 1, fontSize: 16, lineHeight: 22, fontWeight: '800', color: colors.text },
  pill: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  note: { fontSize: 14, lineHeight: 20, color: colors.text },
  fine: { fontSize: 12, lineHeight: 16, color: colors.muted },
  errorTitle: { fontSize: 16, lineHeight: 22, fontWeight: '800', color: colors.danger },
});