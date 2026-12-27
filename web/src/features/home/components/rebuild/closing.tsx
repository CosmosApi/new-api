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
import { useRef, useState } from 'react'

import { usePublicCopy } from '@/hooks/use-public-language'

import { Copy } from './guide'

const email = 'support@picorouter.com'

function PaperPlane() {
  return (
    <svg
      className='paper-plane'
      aria-hidden='true'
      viewBox='0 0 288 164'
      fill='none'
    >
      <defs>
        <pattern
          id='fold-hatch'
          width='4'
          height='4'
          patternUnits='userSpaceOnUse'
          patternTransform='rotate(33)'
        >
          <path d='M0 0V4' stroke='#802d12' strokeWidth='1.4' />
        </pattern>
        <linearGradient id='fold-light' x1='0' y1='0' x2='1' y2='1'>
          <stop stopColor='#f9c6a5' />
          <stop offset='1' stopColor='#e67c50' />
        </linearGradient>
      </defs>
      <path
        d='M11 121C44 163 104 130 101 105C97 72 51 89 65 118C80 150 131 121 159 78'
        stroke='#af4f30'
        strokeWidth='1.45'
        strokeLinecap='round'
        strokeDasharray='4 6'
        className='flight'
      />
      <circle cx='11' cy='121' r='4' stroke='#b6502a' strokeWidth='1.5' />
      <g className='fold'>
        <path d='M87 40L256 12L162 72Z' fill='url(#fold-light)' />
        <path d='M162 72L256 12L160 117Z' fill='#bd4e28' />
        <path d='M160 117L177 82L256 12Z' fill='#8f3315' />
        <path d='M160 117L177 82L256 12Z' fill='url(#fold-hatch)' />
        <path d='M171 77L256 12L218 136Z' fill='#dd7044' />
        <path
          d='M87 40L256 12L218 136L171 77L160 117L162 72Z'
          stroke='#9f4224'
          strokeLinejoin='round'
          strokeWidth='1.3'
        />
        <path
          d='M162 72L256 12L171 77M160 117L184 94'
          stroke='#a64825'
          strokeWidth='1.3'
        />
        <path d='M171 77L254 14' stroke='#ffe2c6' strokeWidth='1.2' />
        <path d='M96 41L242 17' stroke='#fff1dd' strokeWidth='1.1' />
        <path
          d='M160 117L171 77L184 94Z'
          fill='url(#fold-hatch)'
          stroke='#9f4224'
        />
      </g>
    </svg>
  )
}

export function Contact() {
  const { zh, localize } = usePublicCopy()
  const modal = useRef<HTMLDialogElement>(null)
  const [choices, change] = useState<number[][]>([[], [], []])
  const [extra, edit] = useState(['', '', ''])
  const groups = zh
    ? [
        ['使用场景', '编程助手', '内部知识库', '客户服务', '批量处理', '其他'],
        [
          '峰值并发',
          '10 路以内',
          '11–50 路',
          '51–200 路',
          '超过 200 路',
          '待评估',
        ],
        ['接入要求', '固定出口 IP', '项目额度', '用量对账', '并发压测'],
      ]
    : [
        [
          'Use case',
          'Coding',
          'Knowledge base',
          'Support',
          'Batch jobs',
          'Other',
        ],
        ['Concurrency', 'Up to 10', '11–50', '51–200', 'Over 200', 'Unsure'],
        [
          'Requirements',
          'Fixed egress IP',
          'Project limits',
          'Cost reports',
          'Load test',
        ],
      ]
  const labels = zh
    ? ['团队名称', '联系邮箱', '模型、网络或其他要求']
    : ['Team', 'Work email', 'Models, network or other needs']
  const lines = groups.map(([label, ...options], i) => [
    label,
    options.filter((_, j) => choices[i].includes(j)).join(zh ? '、' : ', ') ||
      (zh ? '待沟通' : 'To discuss'),
  ])
  const summary = [
    zh
      ? '你好，我们想咨询 Pico Router 企业专线。'
      : 'Hello, we would like to discuss enterprise access to Pico Router.',
    '',
    ...[...lines, ...labels.map((l, i) => [l, extra[i].trim()])]
      .filter(([, v]) => v)
      .map((row) => row.join(zh ? '：' : ': ')),
  ].join('\n')
  const mail = `mailto:${email}?subject=${encodeURIComponent(
    zh ? '企业专线接入咨询' : 'Pico Router enterprise access'
  )}&body=${encodeURIComponent(summary)}`
  function toggle(i: number, j: number) {
    change((prev) =>
      prev.map((group, k) => {
        if (i !== k) return group
        if (group.includes(j)) return group.filter((t) => t !== j)
        return i === 1 ? [j] : [...group, j]
      })
    )
  }
  const answered = choices.filter((g) => g.length).length
  return (
    <section id='apply' className='layout section brief'>
      <div className='brief-header'>
        <div>
          <p className='eyebrow'>08　{zh ? '企业专线　·　' : ''}Enterprise</p>
          <h2>
            {zh ? '团队需要怎样的接入方案？' : 'What does your team need?'}
          </h2>
        </div>
        <a href={`mailto:${email}`}>{email} ↗</a>
      </div>
      <div className='ticket'>
        <div className='ticket-body'>
          <div className='ticket-heading'>
            <strong>{zh ? '接入需求清单' : 'Connection brief'}</strong>
            <button
              type='button'
              disabled={!answered}
              onClick={() => change([[], [], []])}
            >
              {zh ? '清空选择' : 'Clear choices'}{' '}
              <span aria-hidden='true'>↺</span>
            </button>
          </div>
          {groups.map(([title, ...options], i) => (
            <div
              key={title}
              className='pick-line'
              role='group'
              aria-labelledby={`pick-${i}`}
            >
              <div id={`pick-${i}`}>
                {title}
                <small>
                  {i === 1
                    ? localize('单选', 'Choose one')
                    : localize('可多选', 'Choose any')}
                </small>
              </div>
              <div>
                {options.map((option, j) => (
                  <button
                    key={option}
                    type='button'
                    aria-pressed={choices[i].includes(j)}
                    onClick={() => toggle(i, j)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className='ticket-stub'>
          <PaperPlane />
          <div className='stub-actions'>
            <div aria-live='polite' className='ticket-progress'>
              <span aria-hidden='true'>
                {choices.map((g, i) => (
                  <i key={groups[i][0]} data-checked={!!g.length} />
                ))}
              </span>
              {zh ? `已选 ${answered} / 3 类` : `${answered} of 3 answered`}
            </div>
            <button
              type='button'
              className='brief-action'
              aria-haspopup='dialog'
              onClick={() => modal.current?.showModal()}
            >
              {zh ? '预览接入清单' : 'Review brief'}
              <span aria-hidden='true'>↗</span>
            </button>
            <p>
              {zh
                ? '未确定的项目可以留空'
                : 'Skip anything you’re unsure about'}
            </p>
          </div>
        </div>
      </div>
      <dialog
        className='brief-modal'
        ref={modal}
        aria-labelledby='brief-title'
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            window.location.href = mail
          }}
        >
          <div className='brief-header'>
            <h3 id='brief-title'>
              {zh ? '企业接入清单' : 'Your connection brief'}
            </h3>
            <button
              type='button'
              className='dismiss'
              aria-label={zh ? '关闭' : 'Close'}
              onClick={() => modal.current?.close()}
            >
              ×
            </button>
          </div>
          <dl>
            {lines.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <button
            className='adjust'
            type='button'
            onClick={() => modal.current?.close()}
          >
            {zh ? '← 返回修改选项' : '← Edit selections'}
          </button>
          <div className='supplement'>
            {labels.map((label, i) => {
              const props = {
                value: extra[i],
                onChange: (
                  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
                ) => edit(extra.map((v, j) => (i === j ? e.target.value : v))),
              }
              return (
                <label key={label}>
                  {label} <small>{zh ? '选填' : 'Optional'}</small>
                  {i === 2 ? (
                    <textarea
                      {...props}
                      rows={3}
                      maxLength={350}
                      placeholder={
                        zh
                          ? '请勿填写 API 密钥等敏感信息'
                          : 'Do not include API keys or other secrets'
                      }
                    />
                  ) : (
                    <input
                      {...props}
                      type={i === 1 ? 'email' : 'text'}
                      maxLength={80}
                    />
                  )}
                </label>
              )
            })}
          </div>
          <p>
            {zh ? '收件人 ' : 'The draft is addressed to '}
            {email}
            {zh ? '，发送前可编辑。' : ' for you to review and send.'}
          </p>
          <div className='brief-buttons'>
            <button type='submit' className='brief-action'>
              {zh ? '打开邮件草稿' : 'Open mail draft'} ↗
            </button>
            <Copy
              key={summary}
              value={summary}
              label={zh ? '复制清单' : 'Copy brief'}
            />
          </div>
        </form>
      </dialog>
    </section>
  )
}
