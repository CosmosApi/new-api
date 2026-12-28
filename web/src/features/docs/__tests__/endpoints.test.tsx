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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import i18next from 'i18next'
import { afterEach, expect, it } from 'vitest'

import { Setup } from '@/features/home/components/rebuild/guide'
import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { Docs } from '../index'

let client: QueryClient

afterEach(async () => {
  client?.clear()
  await i18next.changeLanguage('en')
})

async function renderPage(component: typeof Docs | typeof Setup, path: string) {
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

it.each(['zh', 'en'])(
  'shows the console and API under one domain in %s docs',
  async (lang) => {
    await i18next.changeLanguage(lang)
    await renderPage(Docs, '/docs')
    const main = await screen.findByRole('main')
    expect(main).toHaveTextContent('https://picorouter.com/dashboard')
    expect(main.textContent).not.toMatch(
      /(?:api|console)\.picorouter\.com|picoapi\.(?:com|dev)/
    )
    expect(main).toHaveTextContent('https://picorouter.com/v1/chat/completions')
    expect(main).toHaveTextContent('https://picorouter.com/v1/models')
    expect(main).toHaveTextContent('Bearer <API_KEY>')
  }
)

it('gives each client the same base URL in the table and its copyable configuration', async () => {
  await renderPage(Docs, '/docs')
  const main = await screen.findByRole('main')
  const root = 'https://picorouter.com'
  const v1 = `${root}/v1`
  for (const [name, url] of [
    ['OpenAI SDK', v1],
    ['Anthropic SDK', root],
    ['Codex CLI', v1],
    ['Claude Code', root],
  ]) {
    const row = screen.getByRole('row', { name: new RegExp(name) })
    expect(row.querySelector('code')?.textContent).toBe(url)
  }
  const examples = Array.from(
    main.querySelectorAll('pre code'),
    (el) => el.textContent
  ).join('\n')
  expect(examples).toContain(`PICO_BASE_URL="${v1}"`)
  expect(examples).toContain(`base_url = "${v1}"`)
  expect(examples).toContain(`ANTHROPIC_BASE_URL="${root}"`)
  for (const url of [v1, root]) {
    expect(examples).toContain(`base_url="${url}"`)
    expect(examples).toContain(`baseURL: "${url}"`)
  }
  expect(examples).not.toContain('/v1/v1')
})

it('uses the versioned public URL in the homepage quickstart', async () => {
  await renderPage(Setup, '/')
  expect(await screen.findByText('https://picorouter.com/v1')).toBeVisible()
})
