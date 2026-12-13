# budget-meal

A Filipino meal-planning app that builds a daily/weekly meal plan around a fixed budget, using real recipe costs instead of guesses.

You tell it how much money you have, how many days, and how many meals a day. It turns that into a plan of ulam that actually fits, with a shopping list of what to buy.

## Why

Eating on a tight budget usually means guessing at the palengke. This app keeps a priced database of common Filipino dishes so the math is done up front:

- **50 dishes** — from ginisang kangkong to sinigang na baboy
- **54 ingredients** with per-pack prices (₱ per kg, per bundle, per can)
- Every dish cost is derived from its ingredient quantities, not estimated per-dish

## Current state

Work in progress. The data layer and project scaffolding are done; screens are being built with Expo Router.

- Budget screen (budget, days, meals → per-meal allowance)
- Meal plan, dish detail, shopping list — in progress

## Data

`meal-data/` is the source of truth, as plain CSV:

| File | What it holds |
| --- | --- |
| `dishes.csv` | Dish name, servings, cook time, pot/pan, rice per serving, total and per-serving cost |
| `ingredients.csv` | Ingredient, pack size, price, and where the price came from |
| `recipe_ingredients.csv` | Per-dish ingredient quantities and their cost |
| `build-data.mjs` | Compiles the CSVs into `src/data/dishes.ts` |
| `cost.py` / `load_data.py` | Early scripts used to sanity-check the costing |

Costs are in Philippine pesos. `with_rice_per_serving` already includes the rice, so it is the number to budget against.

Regenerate the app data after editing any CSV:

```bash
node meal-data/build-data.mjs
```

## Running it

```bash
npm install
npx expo start
```

Then press `a` for Android, `i` for iOS, or `w` for web.

## Stack

- Expo SDK 58 / React Native 0.88 / React 19
- TypeScript (strict)
- Expo Router with typed routes

## License

MIT
