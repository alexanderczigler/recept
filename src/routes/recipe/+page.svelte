<script lang="ts">
  import { resolve } from '$app/paths'
  import type { Recipe } from '#lib/types/recipe.ts'
  import type { PageData } from './$types'

  const { data }: { data: PageData } = $props()
  let query = $state('')
  const sorted = $derived([...data.recipes].sort((a, b) => a.title.localeCompare(b.title, 'sv')))

  const filtered = $derived.by(() => {
    const q = query.trim().toLowerCase()

    if (!q) return sorted

    return sorted.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(q) ||
        recipe.ingredients.some((ingredient) => ingredient.name.toLowerCase().includes(q))
    )
  })

  // Group by first letter, keeping the alphabetical order.
  const groups = $derived.by(() => {
    const result: { letter: string; recipes: Recipe[] }[] = []
    for (const recipe of filtered) {
      const letter = recipe.title.charAt(0).toUpperCase()
      const last = result.at(-1)
      if (last?.letter === letter) last.recipes.push(recipe)
      else result.push({ letter, recipes: [recipe] })
    }
    return result
  })
</script>

<h1>Recept</h1>

{#if data.recipes.length > 0}
  <label class="input m-4 flex w-auto">
    <span class="opacity-50" aria-hidden="true">🔍</span>
    <input type="search" placeholder="Sök recept eller ingrediens" bind:value={query} />
  </label>

  {#if groups.length > 0}
    <ul class="list rounded-box bg-base-200 m-4">
      {#each groups as { letter, recipes } (letter)}
        <li class="text-primary px-4 pt-4 pb-1 text-xs font-bold tracking-wide">{letter}</li>
        {#each recipes as recipe (recipe.slug)}
          <li>
            <a
              href={resolve('/recipe/[slug]', { slug: recipe.slug as string })}
              class="list-row text-base-content hover:bg-base-300 items-center"
            >
              <span class="list-col-grow text-primary font-bold">{recipe.title}</span>
              <span class="text-xs whitespace-nowrap opacity-60">
                {recipe.ingredients.length} ingredienser
              </span>
              <span class="opacity-40" aria-hidden="true">›</span>
            </a>
          </li>
        {/each}
      {/each}
    </ul>
  {:else}
    <p class="opacity-70">Inga recept matchar ”{query}”.</p>
  {/if}
{:else}
  <p>Inga recept hittades.</p>
{/if}
