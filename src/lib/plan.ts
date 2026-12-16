import { DISHES, DISH_BY_NAME, type Dish } from '@/data/dishes';
import { round2 } from './format';

export type PlanInput = {
  budget: number;
  days: number;
  mealsPerDay: number;
  /** How many people eat each meal. Defaults to 1. */

  people?: number;
  /** Ingredients the user already has; their cost is not charged to the plan. */
  pantry?: Pantry;
  /** Equipment the user owns. Dishes requiring other equipment are excluded. */
  equipment?: Equipment;
};

/**
 * grid[day][meal] = dish name.
 * Indexes are 0-based; screens add 1 when displaying.
 */
export type Plan = {
  days: number;
  mealsPerDay: number;
  /** How many people each meal is cooked for. */
  people: number;
  grid: string[][];
  seed: number;
};

/** Names of ingredients the user already owns. Matches `Ingredient.name` / `IngredientMeta.name`. */
export type Pantry = ReadonlySet<string>;

export const EMPTY_PANTRY: Pantry = new Set<string>();

/** Equipment names the user has available (e.g. "pot", "pan"). */
export type Equipment = ReadonlySet<string>;

/** All equipment types present in the dish data. */
export const ALL_EQUIPMENT: Equipment = new Set(
  [...new Set(DISHES.map((dish) => dish.equipment))].sort(),
);

export function hasEquipment(dish: Dish, equipment: Equipment): boolean {
  return equipment.has(dish.equipment);
}

export const MIN_DAYS = 1;
export const MAX_DAYS = 7;
export const MIN_MEALS = 1;
export const MAX_MEALS = 3;
export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 6;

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

/** Ingredient name used for the rice line in the pantry. */
export const RICE_INGREDIENT = 'rice';

/**
 * Cost of one serving including rice, skipping anything already in the pantry.
 * With an empty pantry this equals the dish's `withRicePerServing`.
 */
export function servingCost(dish: Dish, pantry: Pantry = EMPTY_PANTRY): number {
  const ingredients = dish.ingredients.reduce(
    (sum, ingredient) => sum + (pantry.has(ingredient.name) ? 0 : ingredient.cost),
    0,
  );
  const rice = pantry.has(RICE_INGREDIENT) ? 0 : dish.ricePerServing * RICE_PRICE_PER_GRAM;
  return round2(ingredients / dish.servings + rice);
}

export const CHEAPEST_DISH = DISHES.reduce((cheapest, dish) =>
  servingCost(dish) < servingCost(cheapest) ? dish : cheapest,
);

export function cheapestDishFor(equipment: Equipment = ALL_EQUIPMENT): Dish {
  const allowed = DISHES.filter((dish) => hasEquipment(dish, equipment));
  const pool = allowed.length > 0 ? allowed : DISHES;
  return pool.reduce((cheapest, dish) =>
    servingCost(dish) < servingCost(cheapest) ? dish : cheapest,
  );
}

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
    people: clampInt(input.people ?? 1, MIN_PEOPLE, MAX_PEOPLE, 1),
    pantry: input.pantry ?? EMPTY_PANTRY,
    equipment: input.equipment ?? ALL_EQUIPMENT,
  };
}

/**
 * Picks the most generous dish that still fits what's left of the budget,
 * so the plan spends the money instead of leaving it unspent.
 */
function pickDish(options: Dish[], target: number, cost: (dish: Dish) => number, rnd: () => number): Dish {
  const affordable = options.filter((d) => cost(d) <= target + 0.005);
  const pool = affordable.length ? affordable : options;

  const ranked = [...pool].sort((a, b) => cost(b) - cost(a));
  const top = ranked.slice(0, Math.min(4, ranked.length));
  return top[Math.floor(rnd() * top.length)];
}

export function generatePlan(input: PlanInput, seed = Math.floor(Math.random() * 2 ** 31)): Plan {
  const {
    budget,
    days,
    mealsPerDay,
    people = 1,
    pantry = EMPTY_PANTRY,
    equipment = ALL_EQUIPMENT,
  } = normalizeInput(input);
  const rnd = mulberry32(seed);
  const cost = (dish: Dish) => round2(servingCost(dish, pantry) * people);
  const allowed = DISHES.filter((dish) => hasEquipment(dish, equipment));
  const poolBase = allowed.length > 0 ? allowed : DISHES;
  const cheapest = poolBase.reduce((best, dish) => (cost(dish) < cost(best) ? dish : best));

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

      let options = poolBase.filter(
        (dish) => !usedToday.has(dish.name) && dish.name !== lastByMeal[meal],
      );
      if (options.length === 0) options = poolBase.filter((dish) => !usedToday.has(dish.name));
      if (options.length === 0) options = poolBase;

      // Nothing in the pool fits what's left: fall back to the single cheapest dish
      // so an impossible budget overshoots as little as possible.
      const affordable = options.some((d) => cost(d) <= target + 0.005);
      const dish = affordable ? pickDish(options, target, cost, rnd) : cheapest;
      row.push(dish.name);
      remaining -= cost(dish);
      slotsLeft -= 1;
      lastByMeal[meal] = dish.name;
    }
    grid.push(row);
  }

  return { days, mealsPerDay, people, grid, seed };
}

export function dishOf(plan: Plan, day: number, meal: number): Dish {
  const name = plan.grid[day]?.[meal];
  return name ? DISH_BY_NAME[name] : CHEAPEST_DISH;
}

/**
 * Cost of one slot for the whole table: the per-person serving cost times
 * `people`. One slot means one plate per person.
 */
export function slotCost(dish: Dish, people: number, pantry: Pantry = EMPTY_PANTRY): number {
  return round2(servingCost(dish, pantry) * people);
}

export function planTotal(plan: Plan, pantry: Pantry = EMPTY_PANTRY): number {
  let total = 0;
  for (const row of plan.grid) {
    for (const name of row) {
      const dish = DISH_BY_NAME[name];
      if (dish) total += slotCost(dish, plan.people, pantry);
    }
  }
  return round2(total);
}

/** What the plan would cost with nothing in the pantry — used to show savings. */
export function planTotalWithoutPantry(plan: Plan): number {
  return planTotal(plan, EMPTY_PANTRY);
}

export type BudgetStatus = {
  total: number;
  budget: number;
  remaining: number;
  usedRatio: number;
  over: boolean;
  /** Money saved by using what's already at home. */
  saved: number;
};

export function budgetStatus(plan: Plan, budget: number, pantry: Pantry = EMPTY_PANTRY): BudgetStatus {
  const total = planTotal(plan, pantry);
  const remaining = round2(budget - total);
  return {
    total,
    budget,
    remaining,
    usedRatio: budget > 0 ? Math.min(1, total / budget) : 1,
    over: remaining < 0,
    saved: round2(planTotalWithoutPantry(plan) - total),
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
export function swapOptions(
  plan: Plan,
  day: number,
  meal: number,
  pantry: Pantry = EMPTY_PANTRY,
  equipment: Equipment = ALL_EQUIPMENT,
): { dish: Dish; cost: number; delta: number; isCurrent: boolean }[] {
  const current = dishOf(plan, day, meal);
  const costOf = (dish: Dish) => slotCost(dish, plan.people, pantry);
  const currentCost = costOf(current);
  const allowed = DISHES.filter((dish) => hasEquipment(dish, equipment));
  const pool = allowed.some((dish) => dish.name === current.name)
    ? allowed
    : [...allowed, current];
  return [...pool]
    .sort((a, b) => costOf(a) - costOf(b))
    .map((dish) => {
      const cost = costOf(dish);
      return {
        dish,
        cost,
        delta: round2(cost - currentCost),
        isCurrent: dish.name === current.name,
      };
    });
}

export type ShoppingItem = {
  name: string;
  unit: string;
  qty: number;
  /** Full cost if you had to buy it. */
  cost: number;
  /** True when the pantry already covers this ingredient. */
  owned: boolean;
};

export type ShoppingList = {
  /** Everything, owned items included. */
  items: ShoppingItem[];
  /** Only what still needs buying. */
  toBuy: ShoppingItem[];
  /** Covered by the pantry. */
  owned: ShoppingItem[];
  /** Cost of the to-buy items, rice included when it must be bought. */
  toBuyTotal: number;
  /** Value of what the pantry already covers. */
  savedTotal: number;
  /** Cost of the whole plan if nothing were in the pantry. */
  fullTotal: number;
  riceGrams: number;
  riceCost: number;
  riceOwned: boolean;
  meals: number;
};

/**
 * Rolls every slot in the plan into one list of ingredients.
 * A recipe yields `servings` plates, so one slot needs `people / servings`
 * of the recipe — one plate per person.
 */
export function shoppingList(plan: Plan, pantry: Pantry = EMPTY_PANTRY): ShoppingList {
  const people = plan.people;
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
    riceGrams += dish.ricePerServing * servings * people;

    const scale = (servings * people) / dish.servings;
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
          owned: pantry.has(ingredient.name),
        });
      }
    }
  }

  const items = [...merged.values()].sort((a, b) => b.cost - a.cost);
  const riceOwned = pantry.has(RICE_INGREDIENT);
  const riceCost = round2(riceGrams * RICE_PRICE_PER_GRAM);

  const toBuy = items.filter((item) => !item.owned);
  const owned = items.filter((item) => item.owned);

  const toBuyIngredients = round2(toBuy.reduce((sum, item) => sum + item.cost, 0));
  const savedIngredients = round2(owned.reduce((sum, item) => sum + item.cost, 0));

  return {
    items,
    toBuy,
    owned,
    toBuyTotal: round2(toBuyIngredients + (riceOwned ? 0 : riceCost)),
    savedTotal: round2(savedIngredients + (riceOwned ? riceCost : 0)),
    fullTotal: round2(toBuyIngredients + savedIngredients + riceCost),
    riceGrams: round2(riceGrams),
    riceCost,
    riceOwned,
    meals: plan.days * plan.mealsPerDay,
  };
}
