/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useState } from 'react'

import type { CatalogSelection, GroupOption } from '../lib/catalog'

export function useCatalogRail(
  vendor: string | undefined,
  selected: CatalogSelection | undefined,
  change: (name?: string, option?: GroupOption) => void
) {
  const [closed, setClosed] = useState<string[]>([])
  const [folded, setFolded] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  function chooseVendor(name?: string) {
    const next =
      name === vendor && !selected && !closed.includes(name ?? '')
        ? undefined
        : name
    setFolded([])
    if (next !== undefined) {
      setClosed((prev) => prev.filter((key) => key !== next))
    }
    setOpen(next !== undefined)
    change(next)
  }
  function toggleFamily(name: string) {
    setClosed((prev) =>
      prev.includes(name) ? prev.filter((key) => key !== name) : [...prev, name]
    )
  }
  function toggleNotes(keys: string[], collapse: boolean) {
    setFolded((prev) =>
      collapse
        ? [...new Set([...prev, ...keys])]
        : prev.filter((key) => !keys.includes(key))
    )
  }
  function chooseGroup(
    name: string,
    option: GroupOption,
    key: string,
    active: boolean
  ) {
    if (active) {
      if (option.description?.trim()) toggleNotes([key], !folded.includes(key))
      return
    }
    setFolded((prev) =>
      name === vendor ? prev.filter((item) => item !== key) : []
    )
    change(name, option)
  }
  return {
    vendor,
    selected,
    closed,
    folded,
    open,
    setOpen,
    chooseVendor,
    chooseGroup,
    toggleFamily,
    toggleNotes,
  }
}
