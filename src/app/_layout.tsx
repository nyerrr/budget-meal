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
        <Stack.Screen name="index" options={{ title: 'Budget' }} />
        <Stack.Screen name="people" options={{ title: 'People' }} />
        <Stack.Screen name="days" options={{ title: 'Days' }} />
        <Stack.Screen name="meals" options={{ title: 'Meals a day' }} />
        <Stack.Screen name="pantry" options={{ title: 'Pantry' }} />
        <Stack.Screen name="plan" options={{ title: 'Meal plan' }} />
        <Stack.Screen name="shopping" options={{ title: 'Shopping list' }} />
        <Stack.Screen name="dish/[name]" options={{ title: 'Dish' }} />
      </Stack>
    </PlanProvider>
  );
}
