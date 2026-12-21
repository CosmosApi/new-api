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
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fusionDelay } from './fusion-delay'

const MEMBERS = [
  { name: 'Lin', email: 'lin@example.com', roleKey: 'Developer' },
  { name: 'Chen', email: 'chen@example.com', roleKey: 'Admin' },
]

export function FusionTeam() {
  const { t } = useTranslation()
  const stageRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [invited, setInvited] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    let cancelled = false
    const timers: number[] = []
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms))
      })

    const run = async () => {
      while (!cancelled) {
        setOpen(false)
        setTyped('')
        setInvited(false)
        await wait(800)
        if (cancelled) return
        setOpen(true)
        const email = 'shen@example.com'
        for (let i = 1; i <= email.length; i += 1) {
          if (cancelled) return
          setTyped(email.slice(0, i))
          await wait(50)
        }
        await wait(400)
        if (cancelled) return
        setOpen(false)
        setInvited(true)
        await wait(2400)
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      void run()
      return () => {
        cancelled = true
        timers.forEach((id) => window.clearTimeout(id))
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void run()
        }
      },
      { threshold: 0.4 }
    )
    observer.observe(stage)
    return () => {
      cancelled = true
      observer.disconnect()
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  return (
    <section className='section band' id='team'>
      <div className='wrap demo-split'>
        <div className='demo-stage reveal' ref={stageRef} id='teamDemo'>
          <div className='demo-wash' aria-hidden='true' />
          <div className='demo-card' aria-label={t('Member invite demo')}>
            <div className='demo-card-head'>
              <h3>{t('Member management')}</h3>
              <span className='demo-btn-dark'>{t('Invite member')}</span>
            </div>
            <ul className={open ? 'demo-members dimmed' : 'demo-members'}>
              {invited ? (
                <li className='fresh'>
                  <span className='demo-avatar'>S</span>
                  <span className='demo-member-main'>
                    <span className='demo-member-name'>shen@example.com</span>
                    <span className='demo-member-email'>{t('Invite sent · waiting')}</span>
                  </span>
                  <span className='demo-role'>{t('Developer')}</span>
                  <span className='demo-status pending'>{t('Pending')}</span>
                </li>
              ) : null}
              {MEMBERS.map((member) => (
                <li key={member.email}>
                  <span className='demo-avatar'>{member.name.slice(0, 1)}</span>
                  <span className='demo-member-main'>
                    <span className='demo-member-name'>{member.name}</span>
                    <span className='demo-member-email'>{member.email}</span>
                  </span>
                  <span className='demo-role'>{t(member.roleKey)}</span>
                  <span className='demo-status'>{t('Joined')}</span>
                </li>
              ))}
            </ul>
            {open ? (
              <div className='demo-modal'>
                <div className='demo-modal-title'>{t('Invite member')}</div>
                <div className='demo-modal-label'>{t('Email')}</div>
                <div className='demo-input focused'>
                  {typed ? <span>{typed}</span> : <span className='demo-placeholder'>name@company.com</span>}
                  <span className='demo-caret' />
                </div>
                <div className='demo-modal-row'>
                  <span className='demo-chip on'>{t('Developer')}</span>
                  <span className='demo-chip'>{t('Admin')}</span>
                </div>
                <div className='demo-modal-actions'>
                  <span className='demo-btn-light'>{t('Cancel')}</span>
                  <span className='demo-btn-dark'>{t('Send invite')}</span>
                </div>
              </div>
            ) : null}
            {invited ? (
              <div className='demo-toast'>{t('Invite sent in this illustration')}</div>
            ) : null}
          </div>
          <p className='demo-note'>{t('The invite card is a layout demo, not a live workspace.')}</p>
        </div>
        <div className='demo-copy reveal-item' style={fusionDelay('.08s')}>
          <p className='kicker'>{t('Built for teams')} · BUILT FOR TEAMS</p>
          <h2>{t('Give each person a key of their own')}</h2>
          <p className='lead'>
            {t(
              'Create keys in the console, set quota and allowed models, and revoke a key when someone leaves. Usage stays attached to the account that owns the key.'
            )}
          </p>
          <ul className='demo-points'>
            <li>{t('Each key can have its own quota, expiry and model list')}</li>
            <li>{t('Revoke a key and the next request is refused')}</li>
            <li>{t('Usage logs show the model, tokens and cost of a request')}</li>
          </ul>
          <a className='gov-action-link' href='#setup'>
            <span>{t('Open setup steps')}</span>
            <span aria-hidden='true'>→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
