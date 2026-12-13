export type Ingredient = {
  quantity: string;
  unit: string;
  name: string;
  note?: string;
  section?: string;
};

export type Recipe = {
  id: string;
  title: string;
  description: string;
  category: string;
  cuisine: string;
  difficulty: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
  notes: string;
  tags: string[];
  source: string;
  rating: number;
  isFavorite: boolean;
  photoId: string | null;
  timesCooked: number;
  lastCookedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export const CATEGORIES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Rice & Biryani",
  "Curries & Salan",
  "BBQ & Grill",
  "Snacks",
  "Desserts",
  "Baking",
  "Drinks",
  "Salads",
  "Soups",
  "Other",
];

export const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export const UNITS = [
  "",
  "g",
  "kg",
  "ml",
  "litre",
  "cup",
  "tbsp",
  "tsp",
  "pinch",
  "piece",
  "clove",
  "bunch",
  "packet",
  "can",
  "dozen",
  "to taste",
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToRecipe(r: any): Recipe {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? "",
    category: r.category ?? "",
    cuisine: r.cuisine ?? "",
    difficulty: r.difficulty ?? "Easy",
    prepMinutes: r.prep_minutes ?? 0,
    cookMinutes: r.cook_minutes ?? 0,
    servings: r.servings ?? 4,
    ingredients: r.ingredients ?? [],
    steps: r.steps ?? [],
    notes: r.notes ?? "",
    tags: r.tags ?? [],
    source: r.source ?? "",
    rating: r.rating ?? 0,
    isFavorite: !!r.is_favorite,
    photoId: r.photo_id ?? null,
    timesCooked: r.times_cooked ?? 0,
    lastCookedAt: r.last_cooked_at ? new Date(r.last_cooked_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  };
}
