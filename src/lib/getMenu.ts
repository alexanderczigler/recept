import type { Menu } from './types/menu'

const MENU: Menu = {
  '2026-12-28': ['linslasagne-med-zucchinisallad'],
  '2026-12-29': ['pokebowl'],
  '2026-12-30': ['broccoligratäng']
}

export function getMenu(): Menu {
  return MENU
}
