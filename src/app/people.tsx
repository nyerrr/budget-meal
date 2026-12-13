import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { StepScreen } from '@/components/step';
import { Chip } from '@/components/ui';
import { usePlan } from '@/context/plan';
import { colors, spacing } from '@/theme';

const PEOPLE_OPTIONS = [1, 2, 3, 4, 5, 6];

export default function PeopleScreen() {
  const { people, setPeople } = usePlan();

  return (
    <StepScreen
      step={2}
      title="How many are going to eat?"
      hint="Every meal gets one plate per person, so this sets how much we cook and buy."
      actionLabel="Next"
      onAction={() => router.push('/days')}
    >
      <View style={styles.row}>
        {PEOPLE_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={String(value)}
            active={people === value}
            onPress={() => setPeople(value)}
            accessibilityLabel={`${value} ${value === 1 ? 'person' : 'people'}`}
          />
        ))}
      </View>

      <Text style={styles.note}>
        {people === 1
          ? 'Just you, or one plate to share.'
          : `Cooking for ${people} people — one plate each per meal.`}
      </Text>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  note: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
