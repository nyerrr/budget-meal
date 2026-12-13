import csv
import math
import random
from pathlib import Path

DATA = Path(__file__).parent.parent / "meal-data"
# amount of each protein food that counts as enough for one cooking (2 servings)
PROTEIN = {"egg": 2, "chicken": 200, "pork": 200, "ground pork": 100, "galunggong": 200,
           "tilapia": 200, "sardines": 155, "tuna": 155, "tofu": 200, "monggo": 100,
           "tinapa": 100, "corned beef": 150}
VEGETABLES = {"talong", "tomato", "malunggay", "pechay", "sayote", "kangkong", "kalabasa",
              "sitaw", "ampalaya", "okra", "repolyo", "carrot", "togue", "upo", "labanos",
              "banana heart"}


def read_csv(name):
    with open(DATA / name, encoding="utf-8") as f:
        return list(csv.DictReader(f))


ingredients = {r["ingredient"]: r for r in read_csv("ingredients.csv")}

# what one cooking (2 servings) of each dish uses
recipes = {
    r["dish"]: {"rice": 2 * float(r["rice_g_per_serving"])}
    for r in read_csv("dishes.csv")
}
for r in read_csv("recipe_ingredients.csv"):
    recipe = recipes[r["dish"]]
    recipe[r["ingredient"]] = recipe.get(r["ingredient"], 0) + float(r["qty"])


def is_balanced(recipe):
    protein = sum(recipe.get(item, 0) / enough for item, enough in PROTEIN.items())
    vegetables = sum(recipe.get(item, 0) for item in VEGETABLES)
    return protein >= 1 and vegetables >= 100


recipes = {dish: recipe for dish, recipe in recipes.items()
           if is_balanced(recipe) and dish != "Instant noodles with egg and pechay"}


def packs_needed(item, qty):
    return math.ceil(qty / float(ingredients[item]["qty_per_pack"]))


def cash(need):
    return sum(packs_needed(i, q) * float(ingredients[i]["price"]) for i, q in need.items())


def add(need, recipe):
    total = dict(need)
    for item, qty in recipe.items():
        total[item] = total.get(item, 0) + qty
    return total


def plan_week(budget, meals_per_day, days=7, maximize=False):
    total_meals = days * meals_per_day

    # each meal is one serving, so it uses half of the 2-serving recipe
    serving = {d: {i: q / 2 for i, q in r.items()} for d, r in recipes.items()}

    def total_need(menu):
        need = {}
        for dish in menu:
            need = add(need, serving[dish])
        return need

    def cost_of(menu):
        return cash(total_need(menu))

    def valid(menu):
        same_day = any(
            len(set(menu[i:i + meals_per_day])) < len(menu[i:i + meals_per_day])
            for i in range(0, len(menu), meals_per_day)
        )
        return not same_day and all(menu.count(d) <= 4 for d in set(menu))

    def cheap_menu():
        # start from dishes that add the least to the grocery bill
        menu = []
        while len(menu) < total_meals:
            day = menu[len(menu) - len(menu) % meals_per_day:]
            left = [d for d in serving if menu.count(d) < 4 and d not in day]
            if not left:
                menu = []
                continue
            left.sort(key=lambda d: cost_of(menu + [d]))
            menu.append(random.choice(left[:3]))
        return menu

    def improve(menu, score, tries=600):
        # swap one dish at a time and keep the change if the score is not worse
        for _ in range(tries):
            new = menu.copy()
            new[random.randrange(total_meals)] = random.choice(list(serving))
            if valid(new) and score(new) >= score(menu):
                menu = new
        return menu

    def score(menu):
        spent = cost_of(menu)
        if spent > budget:
            return budget - spent  # over budget: cheaper is better
        return spent if maximize else 0

    found = []
    for _ in range(30):
        menu = improve(cheap_menu(), score)
        if cost_of(menu) <= budget:
            found.append(menu)
            if not maximize:
                break
    if not found:
        print("No balanced menu found for this budget. Try more money or fewer meals.")
        return
    menu = max(found, key=cost_of) if maximize else found[0]
    need = total_need(menu)
    spent = cash(need)

    # use what is left on fruit, up to one saba banana per meal
    bananas = 0
    if maximize:
        price = float(ingredients["saba banana"]["price"])
        bananas = min(int((budget - spent) // price), total_meals)
        if bananas:
            need["saba banana"] = need.get("saba banana", 0) + bananas
            spent = cash(need)

    for i, dish in enumerate(menu):
        if i % meals_per_day == 0:
            print(f"Day {i // meals_per_day + 1}")
        print(f"  {dish}")

    print("\nGROCERY LIST")
    for item, qty in sorted(need.items()):
        if qty > 0:
            n = packs_needed(item, qty)
            price = n * float(ingredients[item]["price"])
            print(f"  {item}: {n} x {ingredients[item]['sold_as']} (₱{price:.2f})")
    if bananas:
        print(f"\nIncludes {bananas} saba banana(s) as fruit.")
    print(f"\nCash needed: ₱{spent:.2f}")
    print(f"Money left: ₱{budget - spent:.2f}")


budget = float(input("Budget: "))
days = int(input("How many days (1-7): "))
while not 1 <= days <= 7:
    days = int(input("Type a number from 1 to 7: "))
meals_per_day = int(input("Meals per day (1, 2 or 3): "))
maximize = input("Maximize the budget? (y/n): ").strip().lower() == "y"
plan_week(budget, meals_per_day, days, maximize)