<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/stores'

  import '@fontsource/nunito/400.css'
  import '@fontsource/nunito/700.css' // for font-bold
  import '../app.css'

  const { children } = $props()
</script>

<main>
  <nav class="bg-base-200">
    <ul
      class="menu menu-horizontal m-0 w-full flex-nowrap justify-evenly [--menu-active-bg:var(--color-primary)] [--menu-active-fg:var(--color-primary-content)]"
    >
      <li>
        <a href={resolve('/')} class:menu-active={$page.route.id === '/'}>Meny</a>
      </li>
      <li>
        <a href={resolve('/shoppingList')} class:menu-active={$page.route.id === '/shoppingList'}
          >Veckohandling</a
        >
      </li>
      <li>
        <a href={resolve('/recipe')} class:menu-active={$page.route.id?.startsWith('/recipe')}
          >Recept</a
        >
      </li>
      <li>
        <a href={resolve('/menu.ics')} data-sveltekit-reload title="Kalender" aria-label="Kalender"
          >📅</a
        >
      </li>
    </ul>
  </nav>

  <content>
    {@render children()}
  </content>
</main>
