const THREE_MEALS = ['Almusal', 'Tanghalian', 'Hapunan'];

/** Names the meal when the day has the familiar three; numbers it otherwise. */
export function mealLabel(meal: number, mealsPerDay: number): string {
  return mealsPerDay === 3 ? (THREE_MEALS[meal] ?? `Meal ${meal + 1}`) : `Meal ${meal + 1}`;
}

export function dayLabel(day: number): string {
  return `Day ${day + 1}`;
}
