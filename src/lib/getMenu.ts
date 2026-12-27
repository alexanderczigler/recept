import type { Menu } from './types/menu'

const MENU: Menu = {
  '2026-12-17': ['daal'],
  '2026-12-18': ['italiensk-kycklinggryta', 'italiensk-kycklinggryta'],
  '2026-12-19': ['pokebowl'],
  '2026-12-20': ['tacokväll'],
  '2026-12-21': ['krämig-lax'],
  '2026-12-22': ['linsgryta'],
  '2026-12-23': ['pasta-pesto'],
  '2026-12-24': ['bouillabaisse'],
  '2026-12-25': ['tom-kha-gai'],
  '2026-12-26': ['halloumi-potatis-tzatziki']
}

export function getMenu(): Menu {
  return MENU
}
