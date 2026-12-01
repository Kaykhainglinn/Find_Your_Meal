
import { getFoods } from '@/lib/db';

const normalize = (value) => String(value ?? '').trim().toLowerCase();

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const budget = Number(params.get('budget') || Infinity);
  const category = params.get('category');
  const meal = params.get('meal');
  const spice = params.get('spice');
  const surprise = params.get('surprise') === 'true';

  const foods = await getFoods();
  const matchesFilters = (food, { includeMeal = true } = {}) =>
    Number(food.price) <= budget
    && (!category || normalize(food.category) === normalize(category))
    && (!includeMeal || !meal || normalize(food.mealType) === normalize(meal))
    && (!spice || normalize(spice) === 'any' || normalize(food.spicyLevel) === normalize(spice))
  ;

  let matches = foods.filter((food) => matchesFilters(food));
  let message = '';

  // Meal time is a softer preference than budget, food type, and spice level.
  if (!matches.length && meal) {
    matches = foods.filter((food) => matchesFilters(food, { includeMeal: false }));
    if (matches.length) message = `No ${meal.toLowerCase()} dishes match the other filters, so these results include other meal times.`;
  }

  if (!matches.length) {
    return Response.json({
      foods: [],
      message: 'No dishes match your budget, food type, and spice level. Try increasing your budget or changing those filters.',
    });
  }

  if (surprise) {
    const item = matches[Math.floor(Math.random() * matches.length)];
    return Response.json({ foods: [item], message: message || 'A little surprise, picked just for you.' });
  }

  return Response.json({ foods: matches, message });
}
