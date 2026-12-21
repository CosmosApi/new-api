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
import { useRef } from 'react'

import { BrandHero } from '../brand/brand-hero'
import { FusionApply } from './fusion-apply'
import { FusionArchitecture } from './fusion-architecture'
import { FusionBoot } from './fusion-boot'
import { FusionCost } from './fusion-cost'
import { FusionFaq } from './fusion-faq'
import { FusionFooter } from './fusion-footer'
import { FusionPool } from './fusion-pool'
import { FusionPricing } from './fusion-pricing'
import { FusionRoles } from './fusion-roles'
import { FusionSecurity } from './fusion-security'
import { FusionSetup } from './fusion-setup'
import { FusionTeam } from './fusion-team'
import { FusionWhy } from './fusion-why'
import { useFusionReveal } from './use-fusion-reveal'

interface FusionHomeProps {
  isAuthenticated?: boolean
}

export function FusionHome(props: FusionHomeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useFusionReveal(rootRef)

  return (
    <div className='pico-fusion-home' ref={rootRef} id='top'>
      <FusionBoot />
      <BrandHero isAuthenticated={props.isAuthenticated} />
      <FusionArchitecture />
      <FusionPool />
      <FusionPricing />
      <FusionCost />
      <FusionTeam />
      <FusionSecurity />
      <FusionWhy />
      <FusionRoles />
      <FusionSetup />
      <FusionFaq />
      <FusionApply />
      <FusionFooter isAuthenticated={props.isAuthenticated} />
    </div>
  )
}
