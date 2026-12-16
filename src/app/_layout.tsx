import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { BackButton } from '@/components/back-button';
import { PlanProvider } from '@/context/plan';
import { colors, typography } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="dark" />
      <PlanProvider>
        <Stack
          screenOptions={{
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { ...typography.h3, fontSize: 22, fontWeight: '800', color: colors.text },
            headerLeft: ({ canGoBack }) => <BackButton canGoBack={canGoBack} />,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Home', headerShown: false }} />
          <Stack.Screen name="budget" options={{ title: 'Budget' }} />
          <Stack.Screen name="people" options={{ title: 'People' }} />
          <Stack.Screen name="days" options={{ title: 'Days' }} />
          <Stack.Screen name="equipment" options={{ title: 'Equipment' }} />
          <Stack.Screen name="meals" options={{ title: 'Meals a day' }} />
          <Stack.Screen name="pantry" options={{ title: 'Pantry' }} />
          <Stack.Screen name="plan" options={{ title: 'Your meal plan' }} />
          <Stack.Screen name="shopping" options={{ title: 'Shopping list' }} />
          <Stack.Screen name="dish/[name]" options={{ title: 'Dish' }} />
        </Stack>
      </PlanProvider>
    </SafeAreaProvider>
  );
}
