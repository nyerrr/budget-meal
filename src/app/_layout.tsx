import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PlanProvider } from '@/context/plan';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <PlanProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.brand },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.card },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Budget meal' }} />
        <Stack.Screen name="pantry" options={{ title: 'Sangkap sa bahay' }} />
        <Stack.Screen name="plan" options={{ title: 'Meal plan' }} />
        <Stack.Screen name="shopping" options={{ title: 'Shopping list' }} />
        <Stack.Screen name="dish/[name]" options={{ title: 'Dish' }} />
      </Stack>
    </PlanProvider>
  );
}
