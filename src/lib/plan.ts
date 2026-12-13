import { DISHES, DISH_BY_NAME, type Dish } from '@/data/dishes';
import { round2 } from './format';

export type PlanInput = {
  budget: number;
  days: number;
  mealsPerDay: number;
};

/**
 * grid[day][meal] = dish name.
 * Indexes are 0-based; screens add 1 when displaying.
 */
export type Plan = {
  days: number;
  mealsPerDay: number;
  grid: string[][];
  seed: number;
};

export const MIN_DAYS = 1;
export const MAX_DAYS = 7;
export const MIN_MEALS = 1;
export const MAX_MEALS = 3;

/**
 * Price of rice per gram, derived from the data instead of hardcoded:
 * for any dish that includes rice, the gap between withRicePerServing and
 * costPerServing is exactly its rice cost.
 */
export const RICE_PRICE_PER_GRAM = (() => {
  const withRice = DISHES.find((d) => d.ricePerServing > 0);
  if (!withRice) return 0.05;
  return (withRice.withRicePerServing - withRice.costPerServing) / withRice.ricePerServing;
})();

export const CHEAPEST_DISH = DISHES.reduce((cheapest, dish) =>
  dish.withRicePerServing < cheapest.withRicePerServing ? dish : cheapest,
);

/** Small deterministic PRNG so a plan can be reproduced from its seed. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function normalizeInput(input: PlanInput): PlanInput {
  return {
    budget: Math.max(0, Math.round(input.budget)),
    days: clampInt(input.days, MIN_DAYS, MAX_DAYS, 7),
    mealsPerDay: clampInt(input.mealsPerDay, MIN_MEALS, MAX_MEALS, 3),
  };
}

/**
 * Picks the most generous dish that still fits what's left of the budget,
 * so the plan spends the money instead of leaving it unspent.
 */
function pickDish(options: Dish[], target: number, rnd: () => number): Dish {
  const affordable = options.filter((d) => d.withRicePerServing <= target + 0.005);
  const pool = affordable.length ? affordable : options;

  const ranked = [...pool].sort((a, b) => b.withRicePerServing - a.withRicePerServing);
  const top = ranked.slice(0, Math.min(4, ranked.length));
  return top[Math.floor(rnd() * top.length)];
}

export function generatePlan(input: PlanInput, seed = Math.floor(Math.random() * 2 ** 31)): Plan {
  const { budget, days, mealsPerDay } = normalizeInput(input);
  const rnd = mulberry32(seed);

  const grid: string[][] = [];
  /** Keeps the same meal slot from repeating on back-to-back days. */
  const lastByMeal: (string | undefined)[] = new Array(mealsPerDay).fill(undefined);

  let remaining = budget;
  let slotsLeft = days * mealsPerDay;

  for (let day = 0; day < days; day++) {
    const row: string[] = [];
    for (let meal = 0; meal < mealsPerDay; meal++) {
      const target = slotsLeft > 0 ? remaining / slotsLeft : 0;
      const usedToday = new Set(row);

      let options = DISHES.filter(
        (dish) => !usedToday.has(dish.name) && dish.name !== lastByMeal[meal],
      );
      if (options.length === 0) options = DISHES.filter((dish) => !usedToday.has(dish.name));
      if (options.length === 0) options = DISHES;

      // Nothing in the pool fits what's left: fall back to the single cheapest dish
      // so an impossible budget overshoots as little as possible.
      const affordable = options.some((d) => d.withRicePerServing <= target + 0.005);
      const dish = affordable ? pickDish(options, target, rnd) : CHEAPEST_DISH;
      row.push(dish.name);
      remaining -= dish.withRicePerServing;
      slotsLeft -= 1;
      lastByMeal[meal] = dish.name;
    }
    grid.push(row);
  }

  return { days, mealsPerDay, grid, seed };
}

export function dishOf(plan: Plan, day: number, meal: number): Dish {
  const name = plan.grid[day]?.[meal];
  return name ? DISH_BY_NAME[name] : CHEAPEST_DISH;
}

export function slotCost(plan: Plan, day: number, meal: number): number {
  return dishOf(plan, day, meal).withRicePerServing;
}

export function planTotal(plan: Plan): number {
  return round2(
    plan.grid.reduce(
      (sum, row) => sum + row.reduce((rowSum, name) => rowSum + (DISH_BY_NAME[name]?.withRicePerServing ?? 0), 0),
      0,
    ),
  );
}

export type BudgetStatus = {
  total: number;
  budget: number;
  remaining: number;
  usedRatio: number;
  over: boolean;
};

export function budgetStatus(plan: Plan, budget: number): BudgetStatus {
  const total = planTotal(plan);
  const remaining = round2(budget - total);
  return {
    total,
    budget,
    remaining,
    usedRatio: budget > 0 ? Math.min(1, total / budget) : 1,
    over: remaining < 0,
  };
}

export function replaceSlot(plan: Plan, day: number, meal: number, dishName: string): Plan {
  if (!DISH_BY_NAME[dishName]) return plan;
  const grid = plan.grid.map((row, dayIndex) =>
    dayIndex === day ? row.map((name, mealIndex) => (mealIndex === meal ? dishName : name)) : row,
  );
  return { ...plan, grid };
}

/** Swap options for a slot: cheapest first, current dish flagged. */
export function swapOptions(plan: Plan, day: number, meal: number): {
  dish: Dish;
  delta: number;
  isCurrent: boolean;
}[] {
  const current = dishOf(plan, day, meal);
  return [...DISHES]
    .sort((a, b) => a.withRicePerServing - b.withRicePerServing)
    .map((dish) => ({
      dish,
      delta: round2(dish.withRicePerServing - current.withRicePerServing),
      isCurrent: dish.name === current.name,
    }));
}

export type ShoppingItem = {
  name: string;
  unit: string;
  qty: number;
  cost: number;
};

export type ShoppingList = {
  items: ShoppingItem[];
  riceGrams: number;
  riceCost: number;
  ingredientsCost: number;
  total: number;
  meals: number;
};

/**
 * Rolls every slot in the plan into one list of ingredients.
 * A recipe yields `servings` plates, so one slot needs 1/servings of a recipe.
 */
export function shoppingList(plan: Plan): ShoppingList {
  const servingsNeeded = new Map<string, number>();
  for (const row of plan.grid) {
    for (const name of row) {
      servingsNeeded.set(name, (servingsNeeded.get(name) ?? 0) + 1);
    }
  }

  const merged = new Map<string, ShoppingItem>();
  let riceGrams = 0;

  for (const [name, servings] of servingsNeeded) {
    const dish = DISH_BY_NAME[name];
    if (!dish) continue;

    // Rice that the recipe doesn't list (most ulam dishes are costed with rice on the side).
    riceGrams += dish.ricePerServing * servings;

    const scale = servings / dish.servings;
    for (const ingredient of dish.ingredients) {
      const key = `${ingredient.name}|${ingredient.unit}`;
      const existing = merged.get(key);
      if (existing) {
        existing.qty = round2(existing.qty + ingredient.qty * scale);
        existing.cost = round2(existing.cost + ingredient.cost * scale);
      } else {
        merged.set(key, {
          name: ingredient.name,
          unit: ingredient.unit,
          qty: round2(ingredient.qty * scale),
          cost: round2(ingredient.cost * scale),
        });
      }
    }
  }

  const items = [...merged.values()].sort((a, b) => b.cost - a.cost);
  const ingredientsCost = round2(items.reduce((sum, item) => sum + item.cost, 0));
  const riceCost = round2(riceGrams * RICE_PRICE_PER_GRAM);

  return {
    items,
    riceGrams: round2(riceGrams),
    riceCost,
    ingredientsCost,
    total: round2(ingredientsCost + riceCost),
    meals: plan.days * plan.mealsPerDay,
  };
}
