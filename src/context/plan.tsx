import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { generatePlan, replaceSlot, type Plan } from '@/lib/plan';

type PlanContextValue = {
  budget: number;
  days: number;
  mealsPerDay: number;
  plan: Plan | null;
  setBudget: (value: number) => void;
  setDays: (value: number) => void;
  setMealsPerDay: (value: number) => void;
  /** Builds a fresh plan from the current budget/days/meals. */
  build: () => Plan;
  swap: (day: number, meal: number, dishName: string) => void;
};

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [budget, setBudget] = useState(1000);
  const [days, setDays] = useState(7);
  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [plan, setPlan] = useState<Plan | null>(null);

  const build = useCallback(() => {
    const next = generatePlan({ budget, days, mealsPerDay });
    setPlan(next);
    return next;
  }, [budget, days, mealsPerDay]);

  const swap = useCallback((day: number, meal: number, dishName: string) => {
    setPlan((current) => (current ? replaceSlot(current, day, meal, dishName) : current));
  }, []);

  const value = useMemo(
    () => ({
      budget,
      days,
      mealsPerDay,
      plan,
      setBudget,
      setDays,
      setMealsPerDay,
      build,
      swap,
    }),
    [budget, days, mealsPerDay, plan, build, swap],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanContextValue {
  const context = useContext(PlanContext);
  if (!context) throw new Error('usePlan must be used inside <PlanProvider>');
  return context;
}
