import { DISHES, DISH_BY_NAME } from '@/data/dishes';
import {
  CHEAPEST_DISH,
  EMPTY_PANTRY,
  budgetStatus,
  generatePlan,
  planTotal,
  replaceSlot,
  servingCost,
  shoppingList,
  swapOptions,
} from '@/lib/plan';

let failures = 0;
function check(label: string, ok: boolean, detail = '') {
  if (!ok) {
    failures++;
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

// An empty pantry must reproduce the CSV cost exactly.
for (const dish of DISHES) {
  check(
    `servingCost(${dish.name}) matches csv`,
    Math.abs(servingCost(dish, EMPTY_PANTRY) - dish.withRicePerServing) < 0.011,
    `${servingCost(dish, EMPTY_PANTRY)} vs ${dish.withRicePerServing}`,
  );
}

// Owning every ingredient makes every dish free.
const fullPantry = new Set(DISHES.flatMap((d) => d.ingredients.map((i) => i.name)).concat('rice'));
for (const dish of DISHES) {
  check(`full pantry zeroes ${dish.name}`, servingCost(dish, fullPantry) === 0);
}

// Owning a staple can only make a dish cheaper, never dearer.
const garlicPantry = new Set(['garlic']);
for (const dish of DISHES) {
  check(
    `garlic never raises ${dish.name}`,
    servingCost(dish, garlicPantry) <= servingCost(dish, EMPTY_PANTRY) + 0.001,
  );
}

for (const budget of [200, 500, 1000, 1500, 2000]) {
  for (const days of [1, 3, 7]) {
    for (const mealsPerDay of [1, 2, 3]) {
      const plan = generatePlan({ budget, days, mealsPerDay });
      const total = planTotal(plan);
      const slots = days * mealsPerDay;
      const floor = CHEAPEST_DISH.withRicePerServing * slots;
      const label = `b=${budget} d=${days} m=${mealsPerDay}`;

      check(
        `${label} grid shape`,
        plan.grid.length === days && plan.grid.every((row) => row.length === mealsPerDay),
      );

      const fits = total <= budget + 0.01;

      // Either it fits the budget, or the budget is below the cheapest possible plan
      // (in which case we fall back to the cheapest dish in every slot).
      check(
        `${label} within budget`,
        fits || Math.abs(total - floor) < 0.01,
        `total=${total} budget=${budget} floor=${floor}`,
      );

      // Variety is best effort: only guaranteed when the plan is affordable.
      if (fits) {
        for (const row of plan.grid) {
          check(`${label} no repeat in a day`, new Set(row).size === row.length, row.join(' | '));
        }
      }

      for (const row of plan.grid) {
        for (const name of row) check(`${label} known dish`, Boolean(DISH_BY_NAME[name]), name);
      }

      // Shopping list must reconcile with the plan total (rounding aside).
      const shopping = shoppingList(plan);
      check(
        `${label} shopping reconciles`,
        Math.abs(shopping.fullTotal - total) <= 0.05 * slots + 0.05,
        `shopping=${shopping.fullTotal} plan=${total}`,
      );
      check(`${label} shopping positive`, shopping.fullTotal > 0);
      check(`${label} nothing owned yet`, shopping.owned.length === 0 && !shopping.riceOwned);

      // With a pantry, the plan can only get cheaper and the to-buy list shrinks.
      const withPantry = generatePlan({ budget, days, mealsPerDay, pantry: garlicPantry });
      check(
        `${label} pantry lowers cost`,
        planTotal(withPantry, garlicPantry) <= planTotal(withPantry) + 0.001,
      );
      const pantryShopping = shoppingList(withPantry, garlicPantry);
      check(
        `${label} pantry shopping reconciles`,
        Math.abs(pantryShopping.toBuyTotal - planTotal(withPantry, garlicPantry)) <=
          0.05 * slots + 0.05,
        `toBuy=${pantryShopping.toBuyTotal} plan=${planTotal(withPantry, garlicPantry)}`,
      );
      check(
        `${label} owned items excluded`,
        pantryShopping.toBuy.every((item) => item.name !== 'garlic'),
      );
      const usesGarlic = withPantry.grid
        .flat()
        .some((name) => DISH_BY_NAME[name]?.ingredients.some((i) => i.name === 'garlic'));
      check(
        `${label} owned counted as saved`,
        usesGarlic
          ? pantryShopping.savedTotal > 0 && pantryShopping.toBuyTotal < pantryShopping.fullTotal
          : pantryShopping.savedTotal === 0 &&
            pantryShopping.toBuyTotal === pantryShopping.fullTotal,
        `garlic=${usesGarlic} saved=${pantryShopping.savedTotal} toBuy=${pantryShopping.toBuyTotal} full=${pantryShopping.fullTotal}`,
      );

      // Swap actually replaces and reprices the slot.
      const options = swapOptions(plan, 0, 0);
      const other = options.find((o) => !o.isCurrent);
      if (other) {
        const swapped = replaceSlot(plan, 0, 0, other.dish.name);
        const current = options.find((o) => o.isCurrent)!;
        check(`${label} swap applied`, swapped.grid[0][0] === other.dish.name);
        check(
          `${label} swap repriced`,
          Math.abs(planTotal(swapped) - (total - current.cost + other.cost)) < 0.01,
        );
      }

      const status = budgetStatus(plan, budget);
      check(
        `${label} status consistent`,
        Math.abs(status.total - total) < 0.01 &&
          status.remaining === Math.round((budget - total) * 100) / 100,
      );
    }
  }
}

// Determinism: same seed must produce the same plan.
const a = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3 }, 42);
const b = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3 }, 42);
check('seed determinism', JSON.stringify(a) === JSON.stringify(b));

// Variety: two different seeds should not produce identical plans.
const c = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3 }, 7);
check('seed variety', JSON.stringify(a) !== JSON.stringify(c));

// A pantry lets the same budget buy better dishes: total should stay within budget
// while the savings figure is positive.
const sample = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3 }, 2026);
const pantry = new Set(['garlic', 'onion', 'cooking oil', 'salt', 'rice', 'soy sauce']);
const withPantry = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3, pantry }, 2026);
const sampleStatus = budgetStatus(withPantry, 1000, pantry);
check('pantry plan fits budget', sampleStatus.total <= 1000.01, `total=${sampleStatus.total}`);
check('pantry plan reports savings', sampleStatus.saved > 0, `saved=${sampleStatus.saved}`);

console.log('\nSample plan (₱1000, 7 days, 3 meals, no pantry):');
sample.grid.forEach((row, i) => console.log(`  Day ${i + 1}: ${row.join(' | ')}`));
console.log(`  Total ${planTotal(sample)}`);

console.log('\nSame budget with 6 pantry staples:');
withPantry.grid.forEach((row, i) => console.log(`  Day ${i + 1}: ${row.join(' | ')}`));
console.log(`  Total ${sampleStatus.total}, saved ${sampleStatus.saved}`);
console.log(`  To buy ${shoppingList(withPantry, pantry).toBuyTotal}`);

console.log(failures === 0 ? '\nAll planner checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
