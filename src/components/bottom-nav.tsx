import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { type ComponentProps } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InteractivePressable } from '@/components/ui';
import { colors, layout, spacing } from '@/theme';

export type BottomNavTab = 'home' | 'plan' | 'shopping' | 'pantry';

const TABS: {
  key: BottomNavTab;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
}[] = [
  { key: 'home', icon: 'home-variant-outline', label: 'Home' },
  { key: 'plan', icon: 'silverware-fork-knife', label: 'Meal plan' },
  { key: 'shopping', icon: 'cart-outline', label: 'Shopping list' },
  { key: 'pantry', icon: 'fridge-outline', label: 'Pantry' },
];

/** Shared tab bar for the planning screens; `active` is the tab the user is on. */
export function BottomNav({ active }: { active: BottomNavTab }) {
  const insets = useSafeAreaInsets();

  const openTab = (key: BottomNavTab) => {
    switch (key) {
      case 'home':
        router.replace('/');
        break;
      case 'plan':
        router.push('/plan');
        break;
      case 'shopping':
        router.push('/shopping');
        break;
      case 'pantry':
        router.push({ pathname: '/pantry', params: { edit: '1' } });
        break;
    }
  };

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      <View style={styles.column}>
        <View style={styles.navBar}>
          {TABS.map((tab) => {
            const selected = tab.key === active;
            return (
              <InteractivePressable
                key={tab.key}
                containerStyle={{ flex: 1 }}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => openTab(tab.key)}
                style={[styles.navItem, selected && styles.navItemActive]}
              >
                <MaterialCommunityIcons
                  name={tab.icon}
                  size={24}
                  color={selected ? colors.brand : colors.muted}
                />
                <Text style={[styles.navLabel, selected && styles.navLabelActive]}>
                  {tab.label}
                </Text>
              </InteractivePressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const navShadow = Platform.select({
  ios: {
    shadowColor: '#7A3A10',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  android: { elevation: 2 },
  default: { boxShadow: '0 4px 12px rgba(122,58,16,0.08)' } as object,
});

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  column: {
    width: '100%',
    maxWidth: layout.maxWidth,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm + 2,
  },
  navBar: {
    flexDirection: 'row',
    gap: 4,
    padding: 6,
    borderRadius: 32,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...navShadow,
  },
  navItem: {
    flex: 1,
    minHeight: 60,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  navItemActive: { backgroundColor: colors.brandSoft },
  navLabel: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    color: colors.muted,
    textAlign: 'center',
  },
  navLabelActive: { color: colors.brand, fontWeight: '700' },
});
