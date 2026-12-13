import csv

with open("dishes.csv", encoding="utf-8") as f:
    costs = {row["dish"]: float(row["with_rice_per_serving"]) for row in csv.DictReader(f)}

print(len(costs), "dishes loaded")
for dish, cost in sorted(costs.items(), key=lambda x: x[1])[:5]:
    print(f"{dish}: ₱{cost:.2f}")
