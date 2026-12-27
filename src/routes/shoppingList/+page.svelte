<script lang="ts">
  import type { Ingredient } from '#lib/types/ingredient.ts'
  import { SvelteSet } from 'svelte/reactivity'
  import type { PageData } from './$types'

  const { data }: { data: PageData } = $props()
  const ingredients = $derived(data.ingredients as Ingredient[])
  const pantry = $derived(data.pantry as string[])
  const sides = $derived(data.sides as string[])
  const staples = $derived(data.staples as string[])

  // Lokal state för avkryssade ingredienser i inköpslistan
  const checkedItems: SvelteSet<string> = new SvelteSet()

  // Funktion för att toggla avkryssning
  function toggleChecked(itemName: string) {
    if (checkedItems.has(itemName)) {
      checkedItems.delete(itemName)
    } else {
      checkedItems.add(itemName)
    }
  }

  let copied = $state(false)

  function capitalize(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  function checklist(items: { key: string; label: string }[]) {
    return items
      .map(({ key, label }) => `- [${checkedItems.has(key) ? 'x' : ' '}] ${capitalize(label)}`)
      .join('\n')
  }

  // Bygger hela veckohandlingen som en Markdown-checklista (t.ex. för Obsidian)
  function toMarkdown() {
    const plain = (list: string[]) => list.map((item) => ({ key: item, label: item }))
    const sections: [string, { key: string; label: string }[]][] = [
      [
        'Ingredienser',
        ingredients.map(({ name, quantity, unit }) => ({
          key: `${name}|${unit}`,
          label: `${name} (${quantity} ${unit})`
        }))
      ],
      ['Från skafferiet', plain(pantry)],
      ['Valfria tillbehör', plain(sides)],
      ['Alltid hemma', plain(staples)]
    ]

    return [
      '# Veckohandling',
      ...sections
        .filter(([, items]) => items.length > 0)
        .map(([heading, items]) => `## ${heading}\n\n${checklist(items)}`)
    ].join('\n\n')
  }

  async function copyMarkdown() {
    await navigator.clipboard.writeText(toMarkdown() + '\n')
    copied = true
    setTimeout(() => (copied = false), 2000)
  }
</script>

<h1>Veckohandling</h1>

<section class="card bg-base-200 m-4">
  <div class="card-body">
    <h2 class="card-title m-0">Ingredienser</h2>
    {#if ingredients.length > 0}
      <ul class="m-0 space-y-2 capitalize">
        {#each ingredients as { name, quantity, unit } (`${name}|${unit}`)}
          <li>
            <label class="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                class="checkbox checkbox-sm checkbox-primary"
                onchange={() => toggleChecked(`${name}|${unit}`)}
              />
              <span class={{ 'line-through opacity-50': checkedItems.has(`${name}|${unit}`) }}>
                {name}
                <span class="lowercase opacity-70">
                  ({quantity}
                  {unit})
                </span>
              </span>
            </label>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="m-0">Inga ingredienser hittades för veckomenyn.</p>
    {/if}
  </div>
</section>

<section class="card bg-base-200 m-4">
  <div class="card-body">
    <h2 class="card-title m-0">Från skafferiet</h2>
    <ul class="m-0 space-y-2 capitalize">
      {#each pantry as item (item)}
        <li>
          <label class="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              class="checkbox checkbox-sm checkbox-primary"
              onchange={() => toggleChecked(item)}
            />
            <span class={{ 'line-through opacity-50': checkedItems.has(item) }}>{item}</span>
          </label>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="card bg-base-200 m-4">
  <div class="card-body">
    <h2 class="card-title m-0">Valfria tillbehör</h2>
    <ul class="m-0 space-y-2 capitalize">
      {#each sides as item (item)}
        <li>
          <label class="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              class="checkbox checkbox-sm checkbox-primary"
              onchange={() => toggleChecked(item)}
            />
            <span class={{ 'line-through opacity-50': checkedItems.has(item) }}>{item}</span>
          </label>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="card bg-base-200 m-4">
  <div class="card-body">
    <h2 class="card-title m-0">Alltid hemma</h2>
    <ul class="m-0 space-y-2">
      {#each staples as item (item)}
        <li>
          <label class="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              class="checkbox checkbox-sm checkbox-primary"
              onchange={() => toggleChecked(item)}
            />
            <span class={{ 'line-through opacity-50': checkedItems.has(item) }}>{item}</span>
          </label>
        </li>
      {/each}
    </ul>
  </div>
</section>

<button class="btn btn-outline btn-sm btn-primary m-4" onclick={copyMarkdown}>
  {copied ? 'Kopierat!' : 'Kopiera markdown'}
</button>
