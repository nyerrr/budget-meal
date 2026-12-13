import { DISH_BY_NAME } from '@/data/dishes';
import {
  CHEAPEST_DISH,
  budgetStatus,
  generatePlan,
  planTotal,
  shoppingList,
  swapOptions,
  replaceSlot,
} from '@/lib/plan';

let failures = 0;
function check(label: string, ok: boolean, detail = '') {
  if (!ok) {
    failures++;
    console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

for (const budget of [200, 500, 1000, 1500, 2000]) {
  for (const days of [1, 3, 7]) {
    for (const mealsPerDay of [1, 2, 3]) {
      const plan = generatePlan({ budget, days, mealsPerDay });
      const total = planTotal(plan);
      const slots = days * mealsPerDay;
      const floor = CHEAPEST_DISH.withRicePerServing * slots;
      const label = `b=${budget} d=${days} m=${mealsPerDay}`;

      check(`${label} grid shape`, plan.grid.length === days && plan.grid.every((r) => r.length === mealsPerDay));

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

      // Every slot references a real dish.
      for (const row of plan.grid) {
        for (const name of row) check(`${label} known dish`, Boolean(DISH_BY_NAME[name]), name);
      }

      // Shopping list must reconcile with the plan total (rounding aside).
      const shopping = shoppingList(plan);
      check(
        `${label} shopping reconciles`,
        Math.abs(shopping.total - total) <= 0.05 * slots + 0.05,
        `shopping=${shopping.total} plan=${total}`,
      );
      check(`${label} shopping positive`, shopping.total > 0);

      // Swap actually replaces and reprices the slot.
      const options = swapOptions(plan, 0, 0);
      const other = options.find((o) => !o.isCurrent);
      if (other) {
        const swapped = replaceSlot(plan, 0, 0, other.dish.name);
        check(`${label} swap applied`, swapped.grid[0][0] === other.dish.name);
        check(
          `${label} swap repriced`,
          Math.abs(planTotal(swapped) - (total - options.find((o) => o.isCurrent)!.dish.withRicePerServing + other.dish.withRicePerServing)) < 0.01,
        );
      }

      const status = budgetStatus(plan, budget);
      check(`${label} status consistent`, Math.abs(status.total - total) < 0.01 && status.remaining === Math.round((budget - total) * 100) / 100);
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

const sample = generatePlan({ budget: 1000, days: 7, mealsPerDay: 3 }, 2026);
console.log('\nSample plan (₱1000, 7 days, 3 meals):');
sample.grid.forEach((row, i) => {
  const costs = row.map((_, meal) => swapOptions(sample, i, meal)[0] && 0);
  void costs;
  console.log(`  Day ${i + 1}: ${row.join(' | ')}`);
});
console.log(`  Total ${planTotal(sample)} of 1000`);
console.log(`  Shopping total ${shoppingList(sample).total}`);

console.log(failures === 0 ? '\nAll planner checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
