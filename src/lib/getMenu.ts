import type { Menu } from './types/menu'

const MENU: Menu = {
  '2026-12-28': ['linslasagne-med-zucchinisallad'],
  '2026-12-30': ['pokebowl'],
  '2027-01-01': ['broccoligratäng']
}

export function getMenu(): Menu {
  return MENU
}
