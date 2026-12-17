import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
import { loadState, saveState } from '@/lib/storage';

type PlanContextValue = {
  budget: number;
  days: number;
  mealsPerDay: number;
  /** How many people eat each meal. */
  people: number;
  plan: Plan | null;
  /** The two plans built before the current one; kept on device, no list screen yet. */
  previousPlans: Plan[];
  /** Ingredient names the user says they already have at home. */
  owned: string[];
  ownedSet: Pantry;
  /** Equipment names the user has (e.g. pot, pan). */
  ownedEquipment: string[];
  equipmentSet: Equipment;
  /** Shopping rows the user has ticked off. */
  basket: string[];
  /** True once saved state has been read; screens can wait before redirecting. */
  hydrated: boolean;
  setBudget: (value: number) => void;
  setDays: (value: number) => void;
  setMealsPerDay: (value: number) => void;
  setPeople: (value: number) => void;
  toggleOwned: (name: string) => void;
  clearOwned: () => void;
  toggleEquipment: (name: string) => void;
  toggleBasket: (key: string) => void;
  clearBasket: () => void;
  /** Builds a fresh plan from the current budget/days/meals/people/pantry/equipment. */
  build: () => Plan;
  /** Clears the active plan and its shopping progress while keeping setup choices. */
  clearPlan: () => void;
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
  const [previousPlans, setPreviousPlans] = useState<Plan[]>([]);
  const [basket, setBasket] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  const equipmentSet = useMemo(() => new Set(ownedEquipment), [ownedEquipment]);

  useEffect(() => {
    let cancelled = false;
    void loadState()
      .then((saved) => {
        if (cancelled || !saved) return;
        setBudget(saved.budget);
        setDays(saved.days);
        setMealsPerDay(saved.mealsPerDay);
        setPeople(saved.people);
        setOwned(saved.owned);
        setOwnedEquipment(saved.ownedEquipment);
        setPlan(saved.plan);
        setPreviousPlans(saved.previousPlans);
        setBasket(saved.basket);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveState({
      budget,
      days,
      mealsPerDay,
      people,
      owned,
      ownedEquipment,
      plan,
      previousPlans,
      basket,
    });
  }, [hydrated, budget, days, mealsPerDay, people, owned, ownedEquipment, plan, previousPlans, basket]);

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

  const toggleBasket = useCallback((key: string) => {
    setBasket((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }, []);

  const clearBasket = useCallback(() => setBasket([]), []);

  const build = useCallback(() => {
    const next = generatePlan({
      budget,
      days,
      mealsPerDay,
      people,
      pantry: ownedSet,
      equipment: equipmentSet,
    });
    if (plan) setPreviousPlans((history) => [plan, ...history].slice(0, 2));
    setPlan(next);
    setBasket([]);
    return next;
  }, [plan, budget, days, mealsPerDay, people, ownedSet, equipmentSet]);

  const clearPlan = useCallback(() => {
    setPlan(null);
    setPreviousPlans([]);
    setBasket([]);
  }, []);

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
      previousPlans,
      owned,
      ownedSet,
      ownedEquipment,
      equipmentSet,
      basket,
      hydrated,
      setBudget,
      setDays,
      setMealsPerDay,
      setPeople,
      toggleOwned,
      clearOwned,
      toggleEquipment,
      toggleBasket,
      clearBasket,
      build,
      clearPlan,
      swap,
    }),
    [
      budget,
      days,
      mealsPerDay,
      people,
      plan,
      previousPlans,
      owned,
      ownedSet,
      ownedEquipment,
      equipmentSet,
      basket,
      hydrated,
      toggleOwned,
      clearOwned,
      toggleEquipment,
      toggleBasket,
      clearBasket,
      build,
      clearPlan,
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
