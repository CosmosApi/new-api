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
import {
  KeyRound,
  Maximize2,
  ReceiptText,
  ScrollText,
  Wrench,
} from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { CopyButton } from '@/components/copy-button'
import { LightboxDialog } from '@/components/lightbox-dialog'
import { cn } from '@/lib/utils'

import { KeysDemo, LogsDemo, MeterDemo, ToolsDemo } from './feature-demos'

function trackFrameSpotlight(event: PointerEvent<HTMLDivElement>) {
  const el = event.currentTarget
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
  el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
}

const SHOWCASE_SNIPPETS = {
  tools: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.picoapi.dev/v1",
  apiKey: process.env.PICOAPI_KEY,
});

const res = await client.chat.completions.create({
  model: "claude-sonnet-4-5",
  messages: [{ role: "user", content: "Ship it." }],
});`,
  keys: `curl https://api.picoapi.dev/v1/chat/completions \\
  -H "Authorization: Bearer sk-pico-prod-••••3f9a" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"gpt-4o","messages":[{"role":"user","content":"Hello"}]}'`,
  logs: `{
  "request_id": "req_01J9PICO8F2K",
  "model": "claude-sonnet-4-5",
  "prompt_tokens": 1240,
  "completion_tokens": 602,
  "cost_usd": 0.01275,
  "latency_ms": 412
}`,
  billing: `# Pay-as-you-go · Transparent 1M token ledger
# No monthly seats · No expiry · Instant balance updates
Input:  $3.00 / 1M tokens
Output: $15.00 / 1M tokens`,
} as const

export function BrandFeatures() {
  const { t } = useTranslation()
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const features = [
    {
      id: 'tools' as const,
      indexLabel: '01',
      tag: 'SDK · Drop-in',
      icon: Wrench,
      span: 'md:col-span-2',
      title: t('Works with the tools you use'),
      desc: t(
        'Claude Code, Codex, Cursor, Cherry Studio, Dify and any OpenAI-compatible client.'
      ),
      snippetLabel: 'TypeScript · OpenAI SDK',
      snippet: SHOWCASE_SNIPPETS.tools,
      demo: <ToolsDemo />,
    },
    {
      id: 'keys' as const,
      indexLabel: '02',
      tag: 'Access · Quotas',
      icon: KeyRound,
      span: '',
      title: t('Keys under your control'),
      desc: t(
        'Set a quota, expiry and allowed models for each key, and revoke it any time.'
      ),
      snippetLabel: 'cURL · Scoped Key',
      snippet: SHOWCASE_SNIPPETS.keys,
      demo: <KeysDemo />,
    },
    {
      id: 'logs' as const,
      indexLabel: '03',
      tag: 'Telemetry · Live',
      icon: ScrollText,
      span: '',
      title: t('Every call on record'),
      desc: t(
        'Usage logs show the model, tokens and cost of each request, so every charge can be checked.'
      ),
      snippetLabel: 'JSON · Usage Receipt',
      snippet: SHOWCASE_SNIPPETS.logs,
      demo: <LogsDemo />,
    },
    {
      id: 'billing' as const,
      indexLabel: '04',
      tag: 'Ledger · 1M Rate',
      icon: ReceiptText,
      span: 'md:col-span-2',
      title: t('Pay only for what you use'),
      desc: t(
        'Top up any amount. Calls are billed at the prices on the public price list.'
      ),
      snippetLabel: 'Pricing · Standard',
      snippet: SHOWCASE_SNIPPETS.billing,
      demo: <MeterDemo />,
    },
  ]

  const activeFeature =
    lightboxIndex !== null ? features[lightboxIndex] : undefined

  return (
    <section className='px-6 py-24 md:py-32'>
      <div className='mx-auto max-w-5xl'>
        {/* Editorial Lightbox Gallery Header */}
        <AnimateInView className='flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
          <div className='max-w-xl'>
            <div className='pico-eyebrow mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1'>
              <span className='pico-eyebrow-dot size-1.5 rounded-full' />
              <span className='font-mono text-[10px] tracking-[0.14em]'>
                {t('Interactive Showcase')} · 01–04
              </span>
            </div>
            <h2 className='font-serif text-3xl leading-tight font-medium tracking-tight text-balance md:text-4xl'>
              {t('Built for teams that ship with AI every day')}
            </h2>
          </div>
          <p className='text-muted-foreground max-w-xs text-xs leading-relaxed md:text-right'>
            {t('Click any frame to open the interactive lightbox')}
          </p>
        </AnimateInView>

        {/* Shared-Hairline Architectural Lightbox Grid */}
        <div className='border-border/75 bg-border/65 mt-12 grid gap-px overflow-hidden rounded-2xl border shadow-[0_20px_50px_-34px_rgba(13,22,39,0.3)] md:grid-cols-3'>
          {features.map((f, i) => (
            <AnimateInView key={f.id} delay={i * 70} className={f.span}>
              <div
                onPointerMove={trackFrameSpotlight}
                className='pico-lightbox-frame group relative flex h-full flex-col gap-6 p-6 md:p-8'
              >
                {/* Top Hairline Caption Strip */}
                <div className='flex items-center justify-between gap-3'>
                  <div className='flex items-center gap-2.5'>
                    <span className='text-muted-foreground font-mono text-[11px] font-medium tabular-nums'>
                      {f.indexLabel}
                    </span>
                    <span className='bg-border h-3 w-px' aria-hidden='true' />
                    <span className='text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase'>
                      {f.tag}
                    </span>
                  </div>

                  <button
                    type='button'
                    onClick={() => setLightboxIndex(i)}
                    aria-label={`${t('Open lightbox')}: ${f.title}`}
                    className='border-border/70 bg-background/80 text-muted-foreground hover:border-primary/45 hover:text-primary inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 font-mono text-[11px] transition-all duration-200 group-hover:border-primary/35'
                  >
                    <Maximize2 className='size-3' aria-hidden='true' />
                    <span>{t('Preview')}</span>
                  </button>
                </div>

                <div>
                  <div className='bg-background/90 text-primary border-border/80 flex size-10 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105'>
                    <f.icon aria-hidden className='size-5' strokeWidth={1.75} />
                  </div>
                  <h3 className='mt-5 font-serif text-xl font-medium tracking-tight'>
                    {f.title}
                  </h3>
                  <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>
                    {f.desc}
                  </p>
                </div>

                <div className='mt-auto'>{f.demo}</div>
              </div>
            </AnimateInView>
          ))}
        </div>

        <p className='text-muted-foreground mt-4 text-xs'>
          {t('Card previews use example data.')}
        </p>
      </div>

      {/* Interactive Lightbox Stage */}
      {activeFeature && (
        <LightboxDialog
          open={lightboxIndex !== null}
          onOpenChange={(open) => {
            if (!open) setLightboxIndex(null)
          }}
          index={lightboxIndex ?? 0}
          total={features.length}
          onIndexChange={(next) => setLightboxIndex(next)}
          itemKey={activeFeature.id}
          badge={
            <span className='bg-primary/10 text-primary border-primary/20 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase'>
              {activeFeature.tag}
            </span>
          }
          title={activeFeature.title}
          subtitle={activeFeature.desc}
        >
          <div className='grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]'>
            {/* Interactive Live Preview Canvas */}
            <div className='border-border/75 bg-background/85 flex flex-col justify-between gap-6 rounded-2xl border p-5 sm:p-6'>
              <div className='flex items-start gap-3.5'>
                <div className='bg-primary/10 text-primary border-primary/20 flex size-11 shrink-0 items-center justify-center rounded-xl border'>
                  <activeFeature.icon
                    aria-hidden='true'
                    className='size-5'
                    strokeWidth={1.75}
                  />
                </div>
                <div className='min-w-0'>
                  <p className='font-serif text-lg font-medium tracking-tight'>
                    {activeFeature.title}
                  </p>
                  <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>
                    {activeFeature.desc}
                  </p>
                </div>
              </div>
              <div className='border-border/60 bg-muted/20 rounded-xl border p-4'>
                {activeFeature.demo}
              </div>
            </div>

            {/* Live Integration Snippet Panel */}
            <div className='border-border/75 bg-card/90 flex flex-col overflow-hidden rounded-2xl border'>
              <div className='border-border/60 bg-muted/35 flex items-center justify-between gap-2 border-b px-4 py-2.5'>
                <span className='text-muted-foreground font-mono text-[11px] font-medium'>
                  {activeFeature.snippetLabel}
                </span>
                <CopyButton
                  value={activeFeature.snippet}
                  className='size-7 rounded-lg'
                  iconClassName='size-3.5'
                />
              </div>
              <pre
                className={cn(
                  'text-foreground/90 flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed'
                )}
              >
                <code>{activeFeature.snippet}</code>
              </pre>
            </div>
          </div>
        </LightboxDialog>
      )}
    </section>
  )
}
