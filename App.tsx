import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const BUDGETS = [500, 1000, 1500, 2000];
const MEALS = [1, 2, 3];

type ChipsProps = {
  options: number[];
  selected: number;
  onSelect: (value: number) => void;
  label: (value: number) => string;
};

function Chips({ options, selected, onSelect, label }: ChipsProps) {
  return (
    <View style={styles.row}>
      {options.map((value) => {
        const active = value === selected;
        return (
          <Pressable
            key={value}
            onPress={() => onSelect(value)}
            style={[styles.chip, active && styles.chipActive]}
          >
            
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {label(value)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function App() {
  const [budget, setBudget] = useState(1000);
  const [days, setDays] = useState(7);
  const [meals, setMeals] = useState(3);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Magkano ang budget mo?</Text>
      <Chips options={BUDGETS} selected={budget} onSelect={setBudget} label={(v) => `₱${v}`} />

      <Text style={styles.title}>Ilang araw?</Text>
      <TextInput
        style={[styles.chip, styles.chipText]}
        value={days ? String(days) : ''}
        onChangeText={(t) => setDays(Number(t.replace(/[^1-7]/g, '')))}
        keyboardType="number-pad"
        maxLength={1}
        selectTextOnFocus
        placeholder="1 to 7"
      />
      <Text style={styles.title}>Ilang beses kakain sa isang araw?</Text>
      <Chips options={MEALS} selected={meals} onSelect={setMeals} label={(v) => `${v}x`} />
      <View style={styles.summary}>
        <Text style={styles.summaryText}>{days ? `About ₱${Math.floor(budget / (days * meals))} per meal` : 'Type 1 to 7 days'}</Text>
      </View>

      <Pressable style={styles.button} onPress={() => console.log({ budget, days, meals })}>
        <Text style={styles.buttonText}>Next</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: 24, paddingTop: 72, gap: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '700', color: '#1f2933' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  chip: {
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#e4e7eb',
  },
  chipActive: { backgroundColor: '#15803d', borderColor: '#15803d' },
  chipText: { fontSize: 18, color: '#1f2933' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  summary: { padding: 16, borderRadius: 14, backgroundColor: '#f0fdf4' },
  summaryText: { fontSize: 18, color: '#166534', textAlign: 'center' },
  button: { marginTop: 'auto', padding: 18, borderRadius: 14, backgroundColor: '#15803d' },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#fff', textAlign: 'center' },
});