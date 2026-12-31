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
import { ChevronDown, Layers } from 'lucide-react'
import { type CSSProperties, useId, useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getLobeIcon } from '@/lib/lobe-icon'

import type { useCatalogRail } from '../hooks/use-catalog-rail'
import { vendorStyle, type CatalogBranches } from '../lib/catalog'

export function VendorIcon({ icon }: { icon?: string }) {
  return (
    <span className='prm-logo' aria-hidden>
      {icon ? getLobeIcon(icon, 20) : <Layers size={18} />}
    </span>
  )
}

type RailProps = {
  rail: ReturnType<typeof useCatalogRail>
  branches: CatalogBranches
  matches: CatalogBranches
  count: number
  total: number
}

export function CatalogRail({
  rail,
  branches,
  matches,
  count,
  total,
}: RailProps) {
  const { t } = useTranslation()
  const prefix = useId()
  const list = useRef<HTMLDivElement>(null)
  const selectedBranch = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLDivElement>(null)
  // Scroll only the index. Sorting results or toggling an individual note
  // must leave both the document and the reader's place in the index alone.
  useLayoutEffect(() => {
    const viewport = list.current
    if (!viewport?.clientHeight) return
    const branch = selectedBranch.current
    if (!branch || rail.vendor === undefined) {
      viewport.scrollTop = 0
      return
    }
    if (viewport.scrollHeight <= viewport.clientHeight) return
    const bounds = viewport.getBoundingClientRect()
    const top = bounds.top + (heading.current?.offsetHeight ?? 0)
    const target = branch.getBoundingClientRect()
    const bottom = Math.min(bounds.bottom, window.innerHeight)
    if (target.top >= top && target.bottom <= bottom) return
    // Leave enough room for the last series even when the filters above
    // the index still occupy most of the screen.
    const fit = () => {
      const available =
        window.innerHeight - viewport.getBoundingClientRect().top
      viewport.style.setProperty(
        '--fc-available',
        `${Math.max(210, available - 12)}px`
      )
    }
    fit()
    viewport.scrollTop += target.top - top
    window.addEventListener('resize', fit)
    // A stacked mobile list should stay the same height as the page scrolls.
    if (
      viewport.parentElement &&
      getComputedStyle(viewport.parentElement).position === 'sticky'
    ) {
      window.addEventListener('scroll', fit)
    }
    return () => {
      window.removeEventListener('resize', fit)
      window.removeEventListener('scroll', fit)
      viewport.style.removeProperty('--fc-available')
    }
  }, [rail.vendor, rail.open])
  const notes: string[] = []
  const content = Array.from(branches, ([vendor, branch], index) => {
    const { icon, groups } = branch
    const open = !rail.closed.includes(vendor)
    const current = rail.vendor === vendor
    const style = vendorStyle(vendor)
    const family = t('{{family}} series', {
      family: branch.family || style.family || t('Other'),
    })
    const items =
      open &&
      Array.from(groups, ([group, option], i) => {
        const active =
          rail.selected?.group === group &&
          (rail.selected.vendor === undefined ||
            rail.selected.vendor === vendor)
        const highlight =
          active ||
          (current &&
            !rail.selected &&
            !!matches.get(vendor)?.groups.has(group))
        const description = highlight && option.description?.trim()
        const key = JSON.stringify([vendor, group])
        const expanded = !!description && !rail.folded.includes(key)
        const noteId = `${prefix}-${index}-${i}`
        if (description) notes.push(key)
        return (
          <Button
            key={group}
            variant='ghost'
            className='pw-group fc-twig'
            aria-pressed={active}
            aria-expanded={active && description ? expanded : undefined}
            aria-label={`${option.label} ${option.rate}`}
            aria-describedby={expanded ? noteId : undefined}
            data-highlight={highlight}
            onClick={() => rail.chooseGroup(vendor, option, key, active)}
          >
            <span className='fc-label'>
              <b>{option.label}</b>
              <span className='m-rate'>{option.rate}</span>
            </span>
            {expanded && (
              <span className='fc-summary' id={noteId}>
                {description}
              </span>
            )}
          </Button>
        )
      })
    return (
      <div
        className='fc-branch'
        key={vendor}
        ref={current ? selectedBranch : undefined}
        data-selected={current}
        style={
          { '--sr-hue': style.hue, '--fc-brand': style.brand } as CSSProperties
        }
      >
        <div className='fc-branch-head'>
          <Button
            variant='ghost'
            className='pw-branch'
            aria-pressed={current}
            onClick={() => rail.chooseVendor(vendor)}
          >
            <VendorIcon icon={icon} />
            <b>{family}</b>
            <span className='fc-num'>{groups.size}</span>
          </Button>
          <Button
            variant='ghost'
            className='fc-fold'
            aria-label={t('Toggle {{series}}', { series: family })}
            aria-expanded={open}
            onClick={() => rail.toggleFamily(vendor)}
          >
            <ChevronDown size={13} className='prm-chevron' />
          </Button>
        </div>
        {open && <div className='fc-twigs'>{items}</div>}
      </div>
    )
  })
  const collapse = notes.some((key) => !rail.folded.includes(key))
  return (
    <aside aria-label={t('Model Group')}>
      <Button
        variant='ghost'
        className='pw-fold'
        aria-expanded={rail.open}
        onClick={() => rail.setOpen(!rail.open)}
      >
        <Layers size={15} />
        {t('Model Group')}
        <span>{rail.selected?.group || rail.vendor || t('All')}</span>
        <ChevronDown size={14} className='prm-chevron' />
      </Button>
      <div className='fc-rail' ref={list}>
        <div className='fc-heading' ref={heading}>
          <h2>{t('Group index')}</h2>
          {notes.length ? (
            <Button
              variant='ghost'
              className='fc-notes'
              aria-expanded={collapse}
              onClick={() => rail.toggleNotes(notes, collapse)}
            >
              {collapse ? t('Collapse descriptions') : t('Expand descriptions')}
              <ChevronDown size={13} className='prm-chevron' />
            </Button>
          ) : (
            <span className='m-muted'>
              {t('{{total}} groups', { total: count })}
            </span>
          )}
        </div>
        <Button
          variant='ghost'
          className='pw-allgroups'
          aria-pressed={rail.vendor === undefined && !rail.selected}
          onClick={() => rail.chooseVendor()}
        >
          <Layers size={16} />
          {t('All groups')}
          <span className='fc-num'>{t('{{total}} models', { total })}</span>
        </Button>
        {content}
      </div>
    </aside>
  )
}
