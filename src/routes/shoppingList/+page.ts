import { getMenu } from '#lib/getMenu.ts'
import { getRecipes } from '#lib/getRecipes.ts'
import { getStaples } from '#lib/getStaples.ts'
import type { Ingredient } from '#lib/types/ingredient.ts'
import type { Menu } from '#lib/types/menu.ts'

export async function load(): Promise<{
  ingredients: Ingredient[]
  menu: Menu
  pantry: string[]
  sides: string[]
  staples: string[]
}> {
  const menu = getMenu()
  const recipes = await getRecipes()
  // Past days stay in MENU for the menu page's history, but shouldn't be shopped for.
  // The site is prerendered, so "today" is the build date.
  const today = new Date().toISOString().split('T')[0]
  const plannedRecipeSlugs = Object.entries(menu)
    .filter(([date]) => date >= today)
    .flatMap(([, slugs]) => slugs)

  const ingredients: Ingredient[] = []
  const pantry: string[] = []
  const sides: string[] = []

  for (const slug of plannedRecipeSlugs) {
    const recipe = recipes.find((r) => r.slug === slug)
    if (!recipe) continue
    for (const { name, quantity, unit } of recipe.ingredients) {
      const existingIngredient = ingredients.find(
        (item) => item.name.toLowerCase() === name.toLowerCase() && item.unit === unit
      )
      if (existingIngredient) {
        existingIngredient.quantity += quantity
      } else {
        ingredients.push({ name: name.toLowerCase(), quantity, unit })
      }
    }

    if (recipe.pantry) {
      for (const item of recipe.pantry) {
        if (pantry.includes(item.toLowerCase())) {
          continue
        }
        pantry.push(item.toLowerCase())
      }
    }

    if (recipe.sides) {
      for (const item of recipe.sides) {
        if (sides.includes(item.toLowerCase())) {
          continue
        }
        sides.push(item.toLowerCase())
      }
    }
  }

  ingredients.sort((a, b) => a.name.localeCompare(b.name))
  pantry.sort((a, b) => a.localeCompare(b))

  return { ingredients, menu, pantry, sides, staples: getStaples() }
}
