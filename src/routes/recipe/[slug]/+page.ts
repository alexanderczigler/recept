import type { Recipe } from '#lib/types/recipe.ts'
import { getRecipes } from '#lib/getRecipes.ts'

export async function entries() {
  const recipes = await getRecipes()
  return recipes.map((r) => ({ slug: r.slug as string }))
}

export async function load({ params }): Promise<{ recipe: Recipe }> {
  const { slug } = params

  // Hämta alla recept
  const recipes = await getRecipes()

  // Hitta receptet med matchande slug
  const recipe = recipes.find((r) => r.slug === slug)

  if (!recipe) {
    throw new Error(`Recipe with slug "${slug}" not found`)
  }

  return { recipe }
}
