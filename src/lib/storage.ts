import AsyncStorage from '@react-native-async-storage/async-storage';
import { DISH_BY_NAME } from '@/data/dishes';
import {
  MAX_DAYS,
  MAX_MEALS,
  MAX_PEOPLE,
  MIN_DAYS,
  MIN_MEALS,
  MIN_PEOPLE,
  type Plan,
} from './plan';

/** One key holds the whole app state: one active plan, two older plans, and the basket. */
const STORAGE_KEY = 'budget-meal:state:v1';

export type PersistedState = {
  budget: number;
  days: number;
  mealsPerDay: number;
  people: number;
  owned: string[];
  ownedEquipment: string[];
  plan: Plan | null;
  previousPlans: Plan[];
  basket: string[];
};

function numberIn(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== 'object') return false;
  const plan = value as Partial<Plan>;
  const { days, mealsPerDay, people, grid, seed } = plan;
  if (
    typeof days !== 'number' ||
    typeof mealsPerDay !== 'number' ||
    typeof people !== 'number' ||
    typeof seed !== 'number' ||
    !Number.isInteger(days) ||
    !Number.isInteger(mealsPerDay) ||
    !Number.isInteger(people) ||
    !Number.isFinite(seed)
  ) {
    return false;
  }
  return (
    Array.isArray(grid) &&
    grid.length === days &&
    grid.every(
      (row) =>
        Array.isArray(row) &&
        row.length === mealsPerDay &&
        row.every((name) => typeof name === 'string' && name in DISH_BY_NAME),
    )
  );
}

/** Returns null when there is nothing saved or the saved state cannot be used. */
export async function loadState(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<PersistedState>;
    return {
      budget: numberIn(data.budget, 1000, 1, 100000),
      days: numberIn(data.days, 7, MIN_DAYS, MAX_DAYS),
      mealsPerDay: numberIn(data.mealsPerDay, 3, MIN_MEALS, MAX_MEALS),
      people: numberIn(data.people, 1, MIN_PEOPLE, MAX_PEOPLE),
      owned: stringList(data.owned),
      ownedEquipment: stringList(data.ownedEquipment),
      plan: isPlan(data.plan) ? data.plan : null,
      previousPlans: Array.isArray(data.previousPlans)
        ? data.previousPlans.filter(isPlan).slice(0, 2)
        : [],
      basket: stringList(data.basket),
    };
  } catch {
    return null;
  }
}

/** Serialized writes so a slower earlier save cannot overwrite a newer one. */
let writeQueue: Promise<void> = Promise.resolve();

export function saveState(state: PersistedState): Promise<void> {
  const payload = JSON.stringify(state);
  writeQueue = writeQueue
    .then(() => AsyncStorage.setItem(STORAGE_KEY, payload))
    .catch((): void => {});
  return writeQueue;
}
