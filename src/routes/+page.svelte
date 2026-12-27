<script lang="ts">
  import { resolve } from '$app/paths'
  import type { Recipe } from '#lib/types/recipe.ts'
  import type { PageData } from './$types'
  import { SvelteMap } from 'svelte/reactivity'

  const { data }: { data: PageData } = $props()
  const today = new Date().toISOString().split('T')[0]

  function resolveRecipes(slugs: string[]) {
    const countMap = new SvelteMap<string, number>()
    for (const slug of slugs) {
      countMap.set(slug, (countMap.get(slug) ?? 0) + 1)
    }
    return [...countMap.entries()]
      .map(([slug, count]) => {
        const recipe = data.recipes.find((r: Recipe) => r.slug === slug)
        return recipe ? { recipe, count } : null
      })
      .filter(Boolean) as { recipe: Recipe; count: number }[]
  }

  function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
    // Noon avoids the date shifting a day in other time zones.
    return new Date(`${date}T12:00:00`).toLocaleDateString('sv-SE', options).replace('.', '')
  }

  const days = $derived(
    Object.entries(data.menu)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, slugs]) => ({ date, recipes: resolveRecipes(slugs) }))
      .filter((item) => item.recipes.length > 0)
  )

  const todayRecipes = $derived(days.find((item) => item.date === today))
  const upcomingDays = $derived(days.filter((item) => item.date > today))
  const pastDays = $derived(days.filter((item) => item.date < today))
</script>

<h1>Meny</h1>

{#if todayRecipes}
  <section class="card bg-primary text-primary-content m-4 shadow-sm">
    <div class="card-body">
      <p class="m-0 text-sm font-bold tracking-wide uppercase opacity-80">
        Ikväll · {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
      {#each todayRecipes.recipes as { recipe, count } (recipe.slug)}
        <a
          href={resolve('/recipe/[slug]', { slug: recipe.slug as string })}
          class="text-primary-content flex items-center gap-2 text-2xl font-bold hover:underline"
        >
          {recipe.title}
          {#if count > 1}
            <span class="badge bg-primary-content/20 text-primary-content border-0">{count}×</span>
          {/if}
        </a>
      {/each}
    </div>
  </section>
{/if}

<h2>Planering</h2>

{#snippet dayList(list: typeof days)}
  <ul class="list rounded-box bg-base-200 m-4">
    {#each list as { date, recipes } (date)}
      <li class="list-row items-center">
        <div class="w-12 text-center leading-tight">
          <div class="text-xs uppercase opacity-70">{formatDate(date, { weekday: 'short' })}</div>
          <div class="text-primary text-2xl font-bold">{formatDate(date, { day: 'numeric' })}</div>
          <div class="text-xs opacity-70">{formatDate(date, { month: 'short' })}</div>
        </div>
        <div class="list-col-grow flex flex-col gap-1">
          {#each recipes as { recipe, count } (recipe.slug)}
            <a
              href={resolve('/recipe/[slug]', { slug: recipe.slug as string })}
              class="font-bold hover:underline"
            >
              {recipe.title}
              {#if count > 1}
                <span class="badge badge-soft badge-sm badge-primary ml-1">{count}×</span>
              {/if}
            </a>
          {/each}
        </div>
      </li>
    {/each}
  </ul>
{/snippet}

{#if upcomingDays.length > 0}
  {@render dayList(upcomingDays)}
{:else}
  <p class="opacity-70">Inget planerat framåt.</p>
{/if}

{#if pastDays.length > 0}
  <details class="collapse-arrow rounded-box bg-base-200 collapse m-4 w-auto opacity-70">
    <summary class="collapse-title font-bold">Tidigare ({pastDays.length})</summary>
    <div class="collapse-content p-0">
      {@render dayList(pastDays)}
    </div>
  </details>
{/if}
