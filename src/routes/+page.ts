import { getRecipes } from '#lib/getRecipes.ts'
import { getMenu } from '#lib/getMenu.ts'
import type { Menu } from '#lib/types/menu.ts'
import type { Recipe } from '#lib/types/recipe.ts'

export async function load(): Promise<{ menu: Menu; recipes: Recipe[] }> {
  const recipes = await getRecipes()
  const menu = await getMenu()
  return { menu, recipes }
}
