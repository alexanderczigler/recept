<script lang="ts">
  import { resolve } from '$app/paths'
  import { page } from '$app/stores'

  import '@fontsource/nunito/400.css'
  import '@fontsource/nunito/700.css' // for font-bold
  import '../app.css'

  const { children } = $props()
</script>

<div class="flex min-h-screen flex-col">
  <main class="flex-1">
    <nav class="bg-base-200">
      <ul
        class="menu menu-horizontal m-0 w-full flex-nowrap justify-evenly [--menu-active-bg:var(--color-primary)] [--menu-active-fg:var(--color-primary-content)]"
      >
        <li>
          <a href={resolve('/')} class={{ 'menu-active': $page.route.id === '/' }}>Meny</a>
        </li>
        <li>
          <a
            href={resolve('/shoppingList')}
            class={{ 'menu-active': $page.route.id === '/shoppingList' }}
          >
            Veckohandling
          </a>
        </li>
        <li>
          <a
            href={resolve('/recipe')}
            class={{ 'menu-active': $page.route.id?.startsWith('/recipe') }}
          >
            Recept
          </a>
        </li>
      </ul>
    </nav>

    <content>
      {@render children()}
    </content>
  </main>

  <footer class="bg-base-200 mt-8 flex flex-col items-center gap-2 p-6 text-center text-sm">
    <a
      href={resolve('/menu.ics')}
      data-sveltekit-reload
      class="link link-hover link-primary font-bold"
      title="Prenumerera på menyn i din kalender"
    >
      📅 Kalender
    </a>
    <p class="m-0 opacity-60">
      Intended for private use. Source code and all recipes belong to the public domain.
      <a href="https://github.com/alexanderczigler/recept" class="link">GitHub</a>
    </p>
  </footer>
</div>
