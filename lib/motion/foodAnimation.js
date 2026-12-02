// lib/motion/foodAnimation.js
// Pure helpers governing when Food Finder result cards should replay entrance Stagger.

export const FOOD_STAGGER_LIMIT = 8;

export function getFoodSearchKey(origin, radius) {
  if (!origin || origin.lat == null || origin.lng == null) return "";
  const lat = Number(origin.lat);
  const lng = Number(origin.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return "";
  return `${lat.toFixed(5)},${lng.toFixed(5)}:${Number(radius) || 0}`;
}

export function shouldAnimateFoodResults({
  previousSearchKey = "",
  nextSearchKey = "",
  hasPlaces = false,
  isFilterChange = false,
} = {}) {
  if (!hasPlaces || isFilterChange || !nextSearchKey) return false;
  return previousSearchKey !== nextSearchKey;
}
