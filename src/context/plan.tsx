import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ALL_EQUIPMENT,
  generatePlan,
  replaceSlot,
  type Equipment,
  type Pantry,
  type Plan,
} from '@/lib/plan';

type PlanContextValue = {
  budget: number;
  days: number;
  mealsPerDay: number;
  /** How many people eat each meal. */
  people: number;
  plan: Plan | null;
  /** Ingredient names the user says they already have at home. */
  owned: string[];
  ownedSet: Pantry;
  /** Equipment names the user has (e.g. pot, pan). */
  ownedEquipment: string[];
  equipmentSet: Equipment;
  setBudget: (value: number) => void;
  setDays: (value: number) => void;
  setMealsPerDay: (value: number) => void;
  setPeople: (value: number) => void;
  toggleOwned: (name: string) => void;
  clearOwned: () => void;
  toggleEquipment: (name: string) => void;
  /** Builds a fresh plan from the current budget/days/meals/people/pantry/equipment. */
  build: () => Plan;
  swap: (day: number, meal: number, dishName: string) => void;
};

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [budget, setBudget] = useState(1000);
  const [days, setDays] = useState(7);
  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [people, setPeople] = useState(1);
  const [owned, setOwned] = useState<string[]>([]);
  const [ownedEquipment, setOwnedEquipment] = useState<string[]>([...ALL_EQUIPMENT]);
  const [plan, setPlan] = useState<Plan | null>(null);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  const equipmentSet = useMemo(() => new Set(ownedEquipment), [ownedEquipment]);

  const toggleOwned = useCallback((name: string) => {
    setOwned((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }, []);

  const clearOwned = useCallback(() => setOwned([]), []);

  const toggleEquipment = useCallback((name: string) => {
    setOwnedEquipment((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  }, []);

  const build = useCallback(() => {
    const next = generatePlan({
      budget,
      days,
      mealsPerDay,
      people,
      pantry: ownedSet,
      equipment: equipmentSet,
    });
    setPlan(next);
    return next;
  }, [budget, days, mealsPerDay, people, ownedSet, equipmentSet]);

  const swap = useCallback((day: number, meal: number, dishName: string) => {
    setPlan((current) => (current ? replaceSlot(current, day, meal, dishName) : current));
  }, []);

  const value = useMemo(
    () => ({
      budget,
      days,
      mealsPerDay,
      people,
      plan,
      owned,
      ownedSet,
      ownedEquipment,
      equipmentSet,
      setBudget,
      setDays,
      setMealsPerDay,
      setPeople,
      toggleOwned,
      clearOwned,
      toggleEquipment,
      build,
      swap,
    }),
    [
      budget,
      days,
      mealsPerDay,
      people,
      plan,
      owned,
      ownedSet,
      ownedEquipment,
      equipmentSet,
      toggleOwned,
      clearOwned,
      toggleEquipment,
      build,
      swap,
    ],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanContextValue {
  const context = useContext(PlanContext);
  if (!context) throw new Error('usePlan must be used inside <PlanProvider>');
  return context;
}
