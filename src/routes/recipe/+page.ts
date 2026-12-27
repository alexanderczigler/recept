import type { Recipe } from '#lib/types/recipe.ts'
import { getRecipes } from '#lib/getRecipes.ts'

export async function load(): Promise<{ recipes: Recipe[] }> {
  const recipes = await getRecipes()
  return { recipes }
}
