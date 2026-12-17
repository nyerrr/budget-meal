# budget-meal

A Filipino meal-planning app that builds a meal plan around a fixed budget, using real recipe costs instead of guesses.

You tell it how much money you have, how many days, and how many meals a day. It turns that into a plan of ulam that actually fits, plus a shopping list of what to buy.

## Why

Eating on a tight budget usually means guessing at the palengke. This app keeps a priced database of common Filipino dishes so the math is done up front:

- **50 dishes** — from ginisang kangkong to sinigang na baboy
- **54 ingredients** with per-pack prices (₱ per kg, per bundle, per can)
- Every dish cost is derived from its ingredient quantities, not estimated per-dish

## Screens

| Route | Screen | What it does |
| --- | --- | --- |
| `src/app/index.tsx` | Step 1 · Budget | How much money you have for the whole plan |
| `src/app/people.tsx` | Step 2 · People | How many people eat each meal |
| `src/app/days.tsx` | Step 3 · Days | How many days to plan for |
| `src/app/equipment.tsx` | Step 4 · Equipment | What cooking equipment you have (pot, pan) |
| `src/app/meals.tsx` | Step 5 · Meals | How many meals a day, plus the per-meal allowance |
| `src/app/pantry.tsx` | Step 6 · Pantry | Tick the ingredients you already have at home |
| `src/app/plan.tsx` | Meal plan | Auto-generated plan; tap any slot to swap that dish |
| `src/app/shopping.tsx` | Shopping list | What to buy vs what you already have, with totals against budget |
| `src/app/dish/[name].tsx` | Dish detail | Cook time, equipment, ingredients, and cost breakdown |

Setup is a six-step wizard — **Budget → People → Days → Equipment → Meals → Pantry** — with one question per screen, then the plan is generated. The shared step shell (`src/components/step.tsx`) shows the progress dots and the pinned Next button.

Each meal slot is one plate per person, so `people` multiplies every cost and quantity: a ₱25.16 serving for 4 people costs ₱100.64 per slot, and the shopping list buys enough for four. Equipment limits which dishes can be planned and offered as swaps.

How the plan is built: each slot spends `remaining budget / remaining slots`, so the plan uses the money instead of leaving it unspent. Dishes repeat only when the budget is below the cheapest possible plan.

## Pantry: what you already have

The pantry step asks which ingredients are already in the house. Picking them has two effects:

1. **The plan gets cheaper.** Owned ingredients are not charged, so the same budget can afford better dishes (the plan screen shows the savings).
2. **The shopping list splits.** "To buy" lists only what's missing; "Already at home" lists what the pantry covers, struck through.

Rice is included — tick `Rice` and the per-serving rice cost disappears too.

All UI copy is in English; Filipino dish and ingredient names are kept as-is.

## Data

`meal-data/` is the source of truth, as plain CSV:

| File | What it holds |
| --- | --- |
| `dishes.csv` | Dish name, servings, cook time, pot/pan, rice per serving, total and per-serving cost |
| `ingredients.csv` | Ingredient, category, pack size, price, and where the price came from |
| `recipe_ingredients.csv` | Per-dish ingredient quantities and their cost |
| `build-data.mjs` | Compiles the CSVs into `src/data/dishes.ts` |
| `cost.py` / `load_data.py` | Early scripts used to sanity-check the costing |

Costs are in Philippine pesos. `with_rice_per_serving` already includes the rice (derived at ₱50/kg), so it is the number to budget against.

After editing any CSV, regenerate the typed data the app imports:

```bash
npm run data
```

## Running it

```bash
npm install
npx expo start
```

Press `a` for Android, `i` for iOS, `w` for web, or scan the QR code with Expo Go. Use `npx expo start --tunnel` if your phone isn't on the same network.

## Checks

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # expo lint
npm run verify:plan  # planner invariants: budget, variety, shopping reconciliation
```

`verify:plan` exercises the planner across 45 budget/day/meal combinations and asserts the plan fits the budget, never repeats a dish within a day when affordable, and that the shopping list total reconciles with the plan total.

## Project structure

```
src/
  app/          routes (Expo Router, file-based)
  components/   shared UI primitives and the step shell
  context/      plan state shared across screens
  data/         generated dish data (do not edit by hand)
  lib/          planner, money formatting, labels
meal-data/      CSVs + data compiler
scripts/        verification scripts
```

## Stack

- Expo SDK 58 / React Native 0.88 / React 19
- TypeScript (strict) with `@/*` → `src/*` alias
- Expo Router with typed routes

## Known gaps

- One active plan, the last two plans, and ticked shopping items are saved on device
- No browse/search screen over the 50 dishes, and no price editor
- No EAS build config; not yet installed on a physical device

## License

MIT
