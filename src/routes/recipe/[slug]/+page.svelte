<script lang="ts">
  import { resolve } from '$app/paths'
  import { onDestroy, onMount } from 'svelte'
  import { SvelteSet } from 'svelte/reactivity'
  import type { PageData } from './$types'

  const { data }: { data: PageData } = $props()
  const recipe = $derived(data.recipe)

  function capitalize(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  // Steps marked as done while cooking (not saved).
  const doneSteps = new SvelteSet<number>()

  function toggleStep(index: number) {
    if (doneSteps.has(index)) doneSteps.delete(index)
    else doneSteps.add(index)
  }

  let wakeLock: WakeLockSentinel | null = null
  let screenLockActive = $state(false)
  let wakeLockSupported = $state(false)

  onMount(() => {
    wakeLockSupported = 'wakeLock' in navigator
    document.addEventListener('visibilitychange', handleVisibilityChange)
  })

  onDestroy(() => {
    if (typeof document === 'undefined') return

    document.removeEventListener('visibilitychange', handleVisibilityChange)
    wakeLock?.release()
  })

  async function handleVisibilityChange() {
    if (screenLockActive && !wakeLock && document.visibilityState === 'visible') {
      await requestWakeLock()
    }
  }

  async function requestWakeLock() {
    try {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
      screenLockActive = true
    } catch {
      screenLockActive = false
    }
  }

  async function toggleWakeLock() {
    if (screenLockActive) {
      await wakeLock?.release()
      wakeLock = null
      screenLockActive = false
    } else {
      await requestWakeLock()
    }
  }
</script>

<a href={resolve('/recipe')} class="mx-4 mt-4 block w-fit text-sm opacity-70 hover:underline">
  ‹ Alla recept
</a>

<h1 class="mt-1">{recipe.title}</h1>

<div class="m-4 flex flex-wrap items-center gap-3">
  <span class="text-sm opacity-70">
    {recipe.ingredients.length} ingredienser · {recipe.instructions.length} steg
  </span>
  {#if wakeLockSupported}
    <button
      type="button"
      class={['btn btn-sm btn-primary rounded-full', !screenLockActive && 'btn-outline']}
      onclick={toggleWakeLock}
    >
      {screenLockActive ? '🔆 Skärmen hålls tänd' : '🔅 Håll skärmen tänd'}
    </button>
  {/if}
</div>

<div class="md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-start">
  <section class="card bg-base-200 m-4">
    <div class="card-body gap-4">
      <h2 class="card-title m-0">Ingredienser</h2>
      <ul class="m-0">
        {#each recipe.ingredients as { name, quantity, unit }, i (i)}
          <li class="border-base-300 flex justify-between gap-4 border-b py-2 last:border-0">
            <span>{capitalize(name)}</span>
            <span class="whitespace-nowrap tabular-nums opacity-70">{quantity} {unit}</span>
          </li>
        {/each}
      </ul>

      {#if recipe.pantry?.length}
        <div>
          <h3 class="m-0 mb-2 text-sm">Från skafferiet</h3>
          <div class="flex flex-wrap gap-2">
            {#each recipe.pantry as item (item)}
              <span class="badge badge-soft">{capitalize(item)}</span>
            {/each}
          </div>
        </div>
      {/if}

      {#if recipe.sides?.length}
        <div>
          <h3 class="m-0 mb-2 text-sm">Passande tillbehör</h3>
          <div class="flex flex-wrap gap-2">
            {#each recipe.sides as side (side)}
              <span class="badge badge-soft badge-primary">{capitalize(side)}</span>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  </section>

  <section class="m-4">
    <h2 class="m-0 mb-2">Instruktioner</h2>
    <p class="m-0 mb-3 text-sm opacity-60">Tryck på ett steg för att bocka av det.</p>
    <ol class="m-0 space-y-1">
      {#each recipe.instructions as step, i (i)}
        <li>
          <button
            type="button"
            class={[
              'rounded-box hover:bg-base-200 flex w-full cursor-pointer items-start gap-3 p-2 text-left',
              doneSteps.has(i) && 'opacity-50'
            ]}
            aria-pressed={doneSteps.has(i)}
            onclick={() => toggleStep(i)}
          >
            <span
              class="bg-accent text-accent-content flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            >
              {doneSteps.has(i) ? '✓' : i + 1}
            </span>
            <span class={['pt-0.5', doneSteps.has(i) && 'line-through']}>{step}</span>
          </button>
        </li>
      {/each}
    </ol>
  </section>
</div>
