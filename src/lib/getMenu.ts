import type { Menu } from './types/menu'

const MENU: Menu = {
  '2026-12-13': ['palak-paneer', 'palak-paneer'],
  '2026-12-15': ['färdiga-köttbullar-med-mos'],
  '2026-12-16': ['enkel-fiskgryta-med-saffran', 'enkel-fiskgryta-med-saffran']
}

export function getMenu(): Menu {
  return MENU
}
