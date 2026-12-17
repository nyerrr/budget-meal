import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { usePlan } from '@/context/plan';
import { pesoShort } from '@/lib/format';
import { colors } from '@/theme';

const money = (n: number) => pesoShort(n);

export default function DaysScreen() {
  const { budget, days, mealsPerDay, people, setDays } = usePlan();

  const perDay = days > 0 ? budget / days : 0;
  const meals = days * mealsPerDay;
  const perMeal = meals * people > 0 ? budget / (meals * people) : 0;

  return (
    <StepScreen
      step={3}
      title="How many days are you planning for?"
      hint="Pick anything from a single day up to a full week."
      actionLabel="Next"
      onAction={() => router.push('/equipment')}
    >
      <View style={s.stack}>
        <View style={s.hero}>
          <View style={s.heroTop}>
            <Text style={s.heroLabel}>Planning for</Text>
            {days === 7 ? (
              <View style={s.weekBadge}>
                <Text style={s.weekBadgeText}>Full week</Text>
              </View>
            ) : null}
          </View>
          <Text style={s.heroValue}>
            {days}
            <Text style={s.heroUnit}>{days === 1 ? ' day' : ' days'}</Text>
          </Text>
          <View style={s.divider} />
          <View style={s.stats}>
            <Stat value={money(perDay)} label="per day" first />
            <Stat value={money(perMeal)} label="per meal" />
            <Stat value={String(meals)} label="meals" />
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.caption}>Choose days</Text>
          <View style={s.grid}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Tile key={n} n={n} active={days === n} onPress={() => setDays(n)} />
            ))}
            <Tile n={7} full active={days === 7} onPress={() => setDays(7)} />
          </View>
        </View>

        <Text style={s.note}>
          A 7-day plan covers a full week. You can rebuild or adjust anytime.
        </Text>
      </View>
    </StepScreen>
  );
}

function Tile({
  n,
  active,
  full,
  onPress,
}: {
  n: number;
  active: boolean;
  full?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${n} ${n === 1 ? 'day' : 'days'}${full ? ', full week' : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        s.tile,
        full && s.tileFull,
        active && s.tileActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[s.tileNum, active && s.tileTextActive]}>{n}</Text>
      <Text style={[s.tileUnit, active && s.tileTextActive]}>
        {full ? 'days · full week' : n === 1 ? 'day' : 'days'}
      </Text>
    </Pressable>
  );
}

function Stat({ value, label, first }: { value: string; label: string; first?: boolean }) {
  return (
    <View style={[s.stat, !first && s.statDivided]}>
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

const s = StyleSheet.create({
  stack: { gap: 20 },

  hero: { backgroundColor: colors.brand, borderRadius: 24, padding: 20, gap: 8 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 },
  heroLabel: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#FFFFFF' },
  heroValue: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '800',
    letterSpacing: -1,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  heroUnit: { fontSize: 24, fontWeight: '700', letterSpacing: 0 },
  weekBadge: { backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  weekBadgeText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: colors.brand },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.3)', marginVertical: 4 },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, gap: 2 },
  statDivided: { paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.3)' },
  statValue: { fontSize: 20, lineHeight: 26, fontWeight: '800', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 12, lineHeight: 16, color: '#FFFFFF' },

  section: { gap: 8 },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    width: '31.5%',
    flexGrow: 1,
    minHeight: 72,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    ...shadow,
  },
  tileFull: { width: '100%' },
  tileActive: { backgroundColor: colors.surface, borderColor: colors.brand },
  tileNum: { fontSize: 24, lineHeight: 28, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] },
  tileUnit: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: colors.muted },
  tileTextActive: { color: colors.brand },

  note: { fontSize: 12, lineHeight: 16, color: colors.muted },
});