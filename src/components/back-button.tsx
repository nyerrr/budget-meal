import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { InteractivePressable } from '@/components/ui';

export function BackButton({ canGoBack = true }: { canGoBack?: boolean }) {
  return (
    <InteractivePressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={() => (canGoBack && router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ hovered }) => [styles.button, hovered && styles.buttonHover]}
    >
      <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
    </InteractivePressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C94C0A',
  },
  buttonHover: {
    backgroundColor: '#A93F08',
  },
});