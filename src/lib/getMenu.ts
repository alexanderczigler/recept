import type { Menu } from './types/menu'

const MENU: Menu = {
  '2026-12-02': ['pasta-pesto'],
  '2026-12-03': ['tonfisksallad'],
  '2026-12-04': ['tacopaj-med-creme-fraiche', 'tacopaj-med-creme-fraiche']
}

export function getMenu(): Menu {
  return MENU
}
