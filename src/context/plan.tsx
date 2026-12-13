import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { generatePlan, replaceSlot, type Pantry, type Plan } from '@/lib/plan';

type PlanContextValue = {
  budget: number;
  days: number;
  mealsPerDay: number;
  plan: Plan | null;
  /** Ingredient names the user says they already have at home. */
  owned: string[];
  ownedSet: Pantry;
  setBudget: (value: number) => void;
  setDays: (value: number) => void;
  setMealsPerDay: (value: number) => void;
  toggleOwned: (name: string) => void;
  clearOwned: () => void;
  /** Builds a fresh plan from the current budget/days/meals/pantry. */
  build: () => Plan;
  swap: (day: number, meal: number, dishName: string) => void;
};

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [budget, setBudget] = useState(1000);
  const [days, setDays] = useState(7);
  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [owned, setOwned] = useState<string[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);

  const ownedSet = useMemo(() => new Set(owned), [owned]);

  const toggleOwned = useCallback((name: string) => {
    setOwned((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }, []);

  const clearOwned = useCallback(() => setOwned([]), []);

  const build = useCallback(() => {
    const next = generatePlan({ budget, days, mealsPerDay, pantry: ownedSet });
    setPlan(next);
    return next;
  }, [budget, days, mealsPerDay, ownedSet]);

  const swap = useCallback((day: number, meal: number, dishName: string) => {
    setPlan((current) => (current ? replaceSlot(current, day, meal, dishName) : current));
  }, []);

  const value = useMemo(
    () => ({
      budget,
      days,
      mealsPerDay,
      plan,
      owned,
      ownedSet,
      setBudget,
      setDays,
      setMealsPerDay,
      toggleOwned,
      clearOwned,
      build,
      swap,
    }),
    [budget, days, mealsPerDay, plan, owned, ownedSet, toggleOwned, clearOwned, build, swap],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanContextValue {
  const context = useContext(PlanContext);
  if (!context) throw new Error('usePlan must be used inside <PlanProvider>');
  return context;
}
