import { router } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { colors } from '@/theme';

const C = {
  bg: colors.bg,
  card: colors.surface,
  ink: colors.text,
  muted: colors.muted,
  line: colors.border,
  accent: colors.brand,
  accentSoft: colors.brandSoft,
};

const peso = (n: number) =>
  '₱' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const CATEGORIES = ['All', 'Gulay', 'Isda', 'Karne', 'Itlog'] as const;
type Category = (typeof CATEGORIES)[number];

type Dish = {
  name: string;
  category: Exclude<Category, 'All'>;
  perServing: number; // rice included
  kcal: number;
  tint: string;
  image?: ImageSourcePropType;
  zoom?: number; // enlarge the photo inside its frame
  shiftY?: number; // nudge it up or down (px)
};

// How much the sinigang photo is enlarged inside the banner circle.
const BANNER_ZOOM = 2;

// TODO: build this from your planner data. Values below come from the sample sheet.
const DISHES: Dish[] = [
  {
    name: 'Ginisang monggo',
    category: 'Gulay',
    perServing: 24,
    kcal: 562,
    tint: '#EADFC6',
    image: require('../../assets/images/foods/ginisang-monggo.jpg'),
    zoom: 1.2,
    shiftY: 10,
  },
  {
    name: 'Sinigang na baboy',
    category: 'Karne',
    perServing: 71,
    kcal: 770,
    tint: '#F3DDD0',
    image: require('../../assets/images/foods/Sinigang-na-Baboy.png'),
    zoom: 1.7,
  },
  { name: 'Tortang talong', category: 'Itlog', perServing: 25, kcal: 509, tint: '#DDE5CF', image: require('../../assets/images/foods/Tortang-talong-3.png'), zoom: 1.15 },
  { name: 'Sinigang na galunggong', category: 'Isda', perServing: 52, kcal: 423, tint: '#D8E6EA', image: require('../../assets/images/foods/sinigang na galunggong.png'), zoom: 1.15 },
  { name: 'Ginisang togue with tofu', category: 'Gulay', perServing: 25, kcal: 505, tint: '#E6E3C8', image: require('../../assets/images/foods/Ginisang-Togue-with-Tofu-.jpg'), zoom: 1.15 },
  { name: 'Tinolang manok', category: 'Karne', perServing: 49, kcal: 608, tint: '#F0E0C4', image: require('../../assets/images/foods/tinolang manok.avif'), zoom: 1.15 },
  { name: 'Ginisang ampalaya with egg', category: 'Itlog', perServing: 36, kcal: 460, tint: '#DCE8D2', image: require('../../assets/images/foods/ginisang amplaya.jfif'), zoom: 1.15 }, // eslint-disable-line @typescript-eslint/no-require-imports
  { name: 'Ginisang sardinas with pechay', category: 'Isda', perServing: 28, kcal: 477, tint: '#D9E3E8', image: require('../../assets/images/foods/ginisang sardinas with pechay.webp'), zoom: 1.15 },
];

export default function DashboardScreen() {
  const { budget, days, people, mealsPerDay, plan } = usePlan();
  const [category, setCategory] = useState<Category>('All');

  const meals = days * mealsPerDay;
  const servings = meals * people;
  const perMeal = servings > 0 ? budget / servings : 0;
  const shown = DISHES.filter((d) => category === 'All' || d.category === category);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.column}>
          <View style={s.head}>
            <Text style={s.kicker}>Budget Meal</Text>
            <Text style={s.title}>What&apos;s for ulam?</Text>
          </View>

          <View style={s.banner}>
            <View style={s.bannerPhoto}>
              <Image
                source={require('../../assets/images/foods/Sinigang-na-Baboy.png')}
                style={[s.bannerPhotoImage, { transform: [{ translateY: -12 }, { scale: BANNER_ZOOM }] }]}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </View>
            <View style={s.bannerText}>
              <Text style={s.bannerLabel}>Your budget</Text>
              <Text style={s.bannerAmount}>{peso(budget)}</Text>
              <Text style={s.bannerMeta}>
                {days} {days === 1 ? 'day' : 'days'} · {people} {people === 1 ? 'person' : 'people'}
              </Text>
              <Text style={s.bannerMeta}>
                {meals} meals · ~{peso(perMeal)} each
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/budget')}
                style={({ pressed }) => [s.bannerButton, pressed && s.pressed]}
              >
                <Text style={s.bannerButtonText}>Edit budget</Text>
              </Pressable>
            </View>
          </View>

          <View style={s.sectionHead}>
            <Text style={s.sectionTitle}>Categories</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipRow}
          >
            {CATEGORIES.map((c) => {
              const active = c === category;
              return (
                <Pressable
                  key={c}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCategory(c)}
                  style={[s.chip, active && s.chipActive]}
                >
                  <Text style={[s.chipText, active && s.chipTextActive]}>{c}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={s.sectionHead}>
            <Text style={s.sectionTitle}>Popular dishes</Text>
            <Text style={s.sectionHint}>Cost per serving, rice included</Text>
          </View>
          <View style={s.grid}>
            {shown.map((d) => (
              <View
                key={d.name}
                style={s.card}
                accessible
                accessibilityLabel={`${d.name}, ${d.kcal} calories, about ${peso(d.perServing)} per serving`}
              >
                <View style={[s.photo, { backgroundColor: d.tint }]}>
                  {d.image ? (
                    <Image
                      source={d.image}
                      style={[
                        s.photoImage,
                        d.zoom ? { transform: [{ scale: d.zoom }, { translateY: d.shiftY ?? 0 }] } : null,
                      ]}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={s.initial}>{d.name[0]}</Text>
                  )}
                </View>
                <Text style={s.dishName} numberOfLines={2}>
                  {d.name}
                </Text>
                <View style={s.dishRow}>
                  <Text style={s.kcal}>{d.kcal} kcal</Text>
                  <View style={s.price}>
                    <Text style={s.priceText}>{peso(d.perServing)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={s.footer}>
        <View style={[s.column, s.footerInner]}>
          <Button
            label={plan ? 'View meal plan' : 'Start planning'}
            onPress={() => router.push(plan ? '/plan' : '/budget')}
          />
          {plan ? (
            <Button
              label="Make a new plan"
              variant="secondary"
              onPress={() => router.push('/budget')}
            />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const shadow = Platform.select({
  ios: { shadowColor: '#7A3A10', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 4px 12px rgba(122,58,16,0.08)' } as object,
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  content: { paddingTop: 16, paddingBottom: 24 },
  column: { width: '100%', maxWidth: 520, alignSelf: 'center' },
  pressed: { opacity: 0.85 },

  head: { paddingHorizontal: 20, gap: 2 },
  kicker: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.accent },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },

  banner: {
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 24,
    backgroundColor: C.accent,
    overflow: 'hidden',
    minHeight: 200,
  },
  bannerPhoto: {
    position: 'absolute',
    right: -64,
    bottom: -50,
    width: 250,
    height: 250,
    borderRadius: 105,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  bannerPhotoImage: { width: '100%', height: '100%' },
  bannerText: { padding: 20, gap: 2, width: '64%' },
  bannerLabel: { fontSize: 14, lineHeight: 20, color: '#FFFFFF', fontWeight: '600' },
  bannerAmount: {
    fontSize: 35,
    lineHeight: 46,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  bannerMeta: { fontSize: 13, lineHeight: 18, color: '#FFFFFF' },
  bannerButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  bannerButtonText: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.accent },

  sectionHead: { paddingHorizontal: 20, marginTop: 24, gap: 2 },
  sectionTitle: { fontSize: 20, lineHeight: 26, fontWeight: '800', color: C.ink },
  sectionHint: { fontSize: 13, lineHeight: 18, color: C.muted },

  chipRow: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: C.accent, borderColor: C.accent },
  chipText: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink },
  chipTextActive: { color: '#FFFFFF' },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    rowGap: 14,
  },
  card: {
    width: '48%',
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 8,
    gap: 8,
    ...shadow,
  },
  photo: {
    height: 128,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: { width: '100%', height: '100%' },
  initial: { fontSize: 48, lineHeight: 56, fontWeight: '800', color: 'rgba(31,26,23,0.25)' },
  dishName: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: C.ink,
    paddingHorizontal: 4,
    minHeight: 38,
  },
  dishRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  kcal: { fontSize: 12, lineHeight: 16, color: C.muted },
  price: {
    minWidth: 52,
    backgroundColor: C.accent,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },
  priceText: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },

  footer: { backgroundColor: C.bg, borderTopWidth: 1, borderTopColor: C.line },
  footerInner: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, gap: 2 },
});