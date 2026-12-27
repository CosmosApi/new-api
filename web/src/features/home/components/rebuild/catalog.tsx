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

import { usePublicCopy, usePublicLanguage } from '@/hooks/use-public-language'

import marks from './marks.json'
import { models } from './models'

type Model = (typeof models)[number]
export function Mark({
  model,
  mono = false,
}: {
  model: Model
  mono?: boolean
}) {
  return (
    <svg
      aria-hidden='true'
      width='26'
      height='26'
      viewBox='0 0 24 24'
      fill={mono ? 'currentColor' : model.color}
    >
      {model.icon === 'qwen' ? (
        <text
          x='1'
          y='19'
          fontSize='23'
          fontWeight={620}
          fontFamily='Georgia,serif'
        >
          Q
        </text>
      ) : (
        <path d={marks[model.icon as keyof typeof marks]} />
      )}
    </svg>
  )
}
export function Ecosystem() {
  const { zh, localize } = usePublicCopy()
  const [still, setStill] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  return (
    <section
      className='ecosystem layout'
      aria-label={zh ? '模型生态' : 'Model ecosystem'}
    >
      <div className='ribbon-copy'>
        <p className='eyebrow'>{zh ? '模型生态　·　' : ''}Models</p>
        <h2>{zh ? '常用模型，一处接入' : 'One place for your models'}</h2>
      </div>
      <div className='ribbon' data-still={still}>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden={i !== 0}>
            {models.map((m) => (
              <span key={m.name}>
                <Mark model={m} mono />
                {m.brand}
              </span>
            ))}
          </div>
        ))}
      </div>
      <button
        type='button'
        className='ticker-toggle'
        onClick={() => setStill(!still)}
        aria-label={
          still
            ? localize('继续滚动', 'Play logos')
            : localize('暂停滚动', 'Pause logos')
        }
      >
        {still ? '▷' : 'Ⅱ'}
      </button>
    </section>
  )
}
export function Routing() {
  const zh = usePublicLanguage() === 'zh'
  const [active, set] = useState(0)
  const steps = zh
    ? [
        ['验证身份', '检查密钥状态、有效期和来源 IP。'],
        ['匹配模型', '根据模型 ID 和所属分组，选择可用渠道。'],
        ['记录用量', '按本次调用的输入和输出核算费用。'],
      ]
    : [
        ['Verify access', 'Check the key, expiry date and source IP.'],
        [
          'Route by model',
          'Match the requested model ID to a channel in the key’s group.',
        ],
        ['Record usage', 'Calculate the cost of the input and output.'],
      ]
  const labels = zh ? ['编辑器', '脚本', '应用'] : ['Editor', 'Script', 'App']
  return (
    <section id='route' className='sheet'>
      <div className='layout section split network'>
        <div>
          <p className='eyebrow'>01　{zh ? '请求路径　·　' : ''}Routing</p>
          <h2>
            {zh ? '请求如何抵达模型？' : 'How does a request reach a model?'}
          </h2>
          <p className='intro'>
            {zh
              ? '编辑器、脚本和应用可以共用一个 API 地址。选择一条示例路径，看看网关如何把请求交给不同的模型。'
              : 'Editors, scripts and apps share one endpoint. Trace a sample request to see how it reaches a model.'}
          </p>
          <div className='paths'>
            {steps.map(([name, desc]) => (
              <div key={name}>
                <b>{name}</b>
                <span>{desc}</span>
              </div>
            ))}
          </div>
          <a href='#setup'>{zh ? '查看接入代码' : 'Explore code samples'} ↓</a>
        </div>
        <div className='plot'>
          <div className='plot-caption'>
            <span>FIG. 01　/　{zh ? '路由示意' : 'Sample route'}</span>
            <span>POST　/v1/chat/completions</span>
          </div>
          <div className='circuit'>
            <svg aria-hidden='true' viewBox='0 0 600 320'>
              <defs>
                <pattern
                  id='grid'
                  width='15'
                  height='15'
                  patternUnits='userSpaceOnUse'
                >
                  <circle cx='1' cy='1' r='.95' fill='#635e5040' />
                </pattern>
              </defs>
              <rect width='600' height='320' fill='url(#grid)' />
              {[0, 1, 2].map((i) => {
                const y = 60 + i * 100
                const d = `M90 ${y} H145 C205 ${
                  y
                } 178 160 236 160 H364 C422 160 395 ${y} 455 ${y} H505`
                return (
                  <g key={i}>
                    <path
                      d={d}
                      fill='none'
                      stroke={i === active ? '#bf5530' : '#bdb9ae'}
                      strokeWidth={i === active ? 2 : 1.1}
                    />
                    {i === active &&
                      [0, 1].map((j) => (
                        <circle
                          className='packet'
                          key={['input', 'output', 'cache'][j]}
                          r='5'
                          fill='#d35f35'
                          stroke='#fff6df'
                          strokeWidth='1.6'
                        >
                          <animateMotion
                            dur='3.6s'
                            begin={`${-j * 1.8}s`}
                            path={d}
                            repeatCount='indefinite'
                          />
                        </circle>
                      ))}
                  </g>
                )
              })}
              <g transform='translate(300,160)'>
                {[80, 96, 112].map((r, i) => (
                  <circle
                    key={r}
                    r={r}
                    stroke='#8d7e625c'
                    fill='none'
                    strokeDasharray={i === 2 ? '1 5' : 'none'}
                  />
                ))}
                {Array.from({ length: 60 }, (_, i) => (
                  <path
                    key={i}
                    d={i % 5 ? 'M0 -99v3' : 'M0 -104v8'}
                    transform={`rotate(${i * 6})`}
                    stroke='#837b68'
                  />
                ))}
                <circle
                  r='69'
                  fill='#22201c'
                  stroke='#ede9dd'
                  strokeWidth='6'
                />
                {[0, 1, 2].map((i) => (
                  <path
                    key={i}
                    transform={`translate(0 ${i * 8 - 16})`}
                    d='M-25 -6 0 -19 25 -6 0 7Z'
                    fill={i === 0 ? '#d97757' : 'none'}
                    stroke='#ffc6a9'
                    strokeWidth='1.4'
                  />
                ))}
                <text
                  y='34'
                  textAnchor='middle'
                  fill='#f8f3e8'
                  fontSize='18'
                  fontFamily='Georgia,serif'
                >
                  Pico Router
                </text>
              </g>
            </svg>
            {labels.map((label, i) => (
              <button
                type='button'
                key={label}
                onClick={() => set(i)}
                aria-pressed={active === i}
                style={{ top: `${(60 + i * 100) / 3.2}%` }}
              >
                <span>{label}</span>
                <span>
                  <Mark model={models[i]} />
                  {models[i].brand}
                </span>
              </button>
            ))}
          </div>
          <div className='route-readout' aria-live='polite'>
            {labels[active]}　→　Pico Router　→　{models[active].name}
          </div>
        </div>
      </div>
    </section>
  )
}
export function Prices({
  selected,
  pick,
}: {
  selected: number
  pick: (i: number) => void
}) {
  const { zh, localize } = usePublicCopy()
  const [filter, set] = useState(0)
  const categories = zh
    ? ['全部', '通用对话', '编程推理', '多模态']
    : ['All', 'Chat', 'Coding', 'Multimodal']
  return (
    <div className='prices'>
      <p className='eyebrow'>02　{zh ? '模型与费用　·　' : ''}Pricing</p>
      <div className='spread'>
        <h2>
          {zh ? '选个模型，算算项目预算' : 'Compare models and estimate costs'}
        </h2>
        <div className='switches'>
          {categories.map((v, i) => (
            <button
              type='button'
              key={v}
              onClick={() => set(i)}
              aria-pressed={filter === i}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <p className='fine'>
        {zh
          ? '示例单价，单位为元 / 百万 tokens。实际可用模型和价格以模型广场为准。'
          : 'Sample CNY per million tokens. See the catalog for current availability and rates.'}
      </p>
      <div className='price-list'>
        <div className='price-row price-label'>
          {(zh
            ? ['模型', '输入', '输出', '缓存读取', '预算']
            : ['Model', 'Input', 'Output', 'Cache read', 'Budget']
          ).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {models.map((m, i) =>
          filter && m.category !== filter ? null : (
            <button
              type='button'
              key={m.name}
              className='price-row'
              aria-pressed={selected === i}
              onClick={() => pick(i)}
            >
              <strong>
                <Mark model={m} />
                {m.name}
              </strong>
              {m.price.map((v, j) => (
                <span key={['input', 'output', 'cache'][j]}>
                  <small>
                    {
                      (zh
                        ? ['输入', '输出', '缓存读取']
                        : ['In', 'Out', 'Cache'])[j]
                    }{' '}
                  </small>
                  ¥{v.toFixed(2)}
                </span>
              ))}
              <b>
                {i === selected
                  ? localize('已选 ✓', 'Selected ✓')
                  : localize('试算 ↓', 'Estimate ↓')}
              </b>
            </button>
          )
        )}
      </div>
    </div>
  )
}
