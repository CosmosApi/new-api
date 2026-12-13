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
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getLobeIcon } from '@/lib/lobe-icon'

const families = [
  { name: 'GPT', icon: 'OpenAI' },
  { name: 'Claude', icon: 'Claude.Color' },
  { name: 'Gemini', icon: 'Gemini.Color' },
  { name: 'DeepSeek', icon: 'DeepSeek.Color' },
  { name: 'Qwen', icon: 'Qwen.Color' },
  { name: 'Kimi', icon: 'Kimi' },
]

export function BrandProviders() {
  const { t } = useTranslation()
  return (
    <nav className='lake-dock lake-lens' aria-label={t('Explore models')}>
      {families.map((model) => (
        <Link
          key={model.name}
          to='/pricing'
          search={{ search: model.name }}
          aria-label={model.name}
          className='lake-model'
        >
          <span className='lake-icon' aria-hidden>
            {getLobeIcon(model.icon, 32)}
          </span>
          <span className='lake-model-name' aria-hidden>
            {model.name}
          </span>
        </Link>
      ))}
      <Button
        variant='ghost'
        className='lake-pricing'
        aria-label={t('View Pricing')}
        render={<Link to='/pricing' />}
      >
        <span>{t('View Pricing')}</span>
        <ArrowUpRight aria-hidden />
      </Button>
    </nav>
  )
}
