import { DISHES, DISH_BY_NAME } from '@/data/dishes';
import {
  ALL_EQUIPMENT,
  CHEAPEST_DISH,
  EMPTY_PANTRY,
  budgetStatus,
  cheapestDishFor,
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

// People multiplier: every slot is one plate per person.
for (const people of [1, 2, 4, 6]) {
  const plan = generatePlan({ budget: 1500, days: 5, mealsPerDay: 3, people }, 99);
  const slots = plan.days * plan.mealsPerDay;
  check(`people=${people} stored`, plan.people === people);

  const perPerson = plan.grid
    .flat()
    .reduce((sum, name) => sum + servingCost(DISH_BY_NAME[name]), 0);
  check(
    `people=${people} total scales`,
    Math.abs(planTotal(plan) - perPerson * people) <= 0.01 * slots + 0.01,
    `total=${planTotal(plan)} perPerson=${perPerson}`,
  );

  // Shopping list quantities and rice scale with the number of plates.
  const one = shoppingList({ ...plan, people: 1 });
  const many = shoppingList({ ...plan, people });
  check(
    `people=${people} shopping scales`,
    Math.abs(many.fullTotal - one.fullTotal * people) <= 0.05 * slots * people + 0.05,
    `full=${many.fullTotal} expected=${one.fullTotal * people}`,
  );
  check(
    `people=${people} rice scales`,
    Math.abs(many.riceGrams - one.riceGrams * people) < 0.05,
    `rice=${many.riceGrams} expected=${one.riceGrams * people}`,
  );

  const status = budgetStatus(plan, 1500);
  check(
    `people=${people} status uses people`,
    Math.abs(status.total - planTotal(plan)) < 0.01,
  );

  const options = swapOptions(plan, 0, 0);
  const other = options.find((o) => !o.isCurrent);
  const current = options.find((o) => o.isCurrent);
  if (other && current) {
    check(
      `people=${people} swap prices people`,
      Math.abs(other.delta - (other.cost - current.cost)) < 0.01,
    );
  }
}

// A budget too small for everyone must fall back to the cheapest possible plan.
const tight = generatePlan({ budget: 300, days: 3, mealsPerDay: 3, people: 4 }, 7);
const tightFloor = CHEAPEST_DISH.withRicePerServing * 9 * 4;
check(
  'people floor fallback',
  planTotal(tight) <= tightFloor + 0.01,
  `total=${planTotal(tight)} floor=${tightFloor}`,
);

// Equipment filter: only dishes you can cook are planned and offered.
for (const equipment of [new Set(['pot']), new Set(['pan'])]) {
  const plan = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3, people: 1, equipment }, 11);
  const names = plan.grid.flat();
  check(
    `equipment ${[...equipment][0]} respected`,
    names.every((name) => equipment.has(DISH_BY_NAME[name].equipment)),
    names.filter((name) => !equipment.has(DISH_BY_NAME[name].equipment)).join(', '),
  );
  const options = swapOptions(plan, 0, 0, EMPTY_PANTRY, equipment);
  check(
    `equipment ${[...equipment][0]} swap filtered`,
    options.every((option) => equipment.has(option.dish.equipment)),
  );
}
const potOnlyCheapest = cheapestDishFor(new Set(['pot']));
check('cheapest pot is pot', potOnlyCheapest.equipment === 'pot', potOnlyCheapest.name);
check('all equipment includes pot+pan', ALL_EQUIPMENT.has('pot') && ALL_EQUIPMENT.has('pan'));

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
