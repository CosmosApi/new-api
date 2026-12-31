import { Link } from '@tanstack/react-router'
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
import { KeyRound, Layers } from 'lucide-react'
import { memo, useState } from 'react'

import { PublicPicker } from '@/components/public-picker'
import { usePublicCopy } from '@/hooks/use-public-language'

import { Mark } from './catalog'
import { models } from './models'

const members = [
  {
    owner: 'Maya Ellis',
    key: 'editor-dev',
    cn: '开发联调',
    job: 'Development',
    model: 0,
    used: 72,
    cap: 180,
  },
  {
    owner: 'Leo Martin',
    key: 'review-ci',
    cn: '代码审查',
    job: 'Code review',
    model: 1,
    used: 215,
    cap: 300,
  },
  {
    owner: 'Nina Brooks',
    key: 'search-prod',
    cn: '线上搜索',
    job: 'Search',
    model: 2,
    used: 93,
    cap: 450,
  },
]
const sum = (data: number[]) => data.reduce((a, v) => a + v, 0)
const money = (v: number) => `¥${v.toFixed(2)}`
const daily = Array.from({ length: 30 }, (_, day) =>
  members.map((person, i) => {
    const count = Math.round(
      140 +
        day * 5 +
        90 * Math.sin((day + i) * 1.67) +
        55 * Math.cos(day * 0.53 + 2 * i) +
        i * 33
    )
    const [input, output] = models[person.model].price
    const tokensIn = count * (900 + i * 150),
      tokensOut = count * (150 + i * 35)
    return {
      count,
      tokens: tokensIn + tokensOut,
      cost: (tokensIn * input + tokensOut * output) / 1e6,
    }
  })
)
export function Usage() {
  const { zh, localize } = usePublicCopy()
  const [days, period] = useState(7)
  const [who, choose] = useState(-1)
  const [focus, inspect] = useState<number | null>(null)
  const rows = daily
    .slice(-days)
    .map((r) => r.filter((_, i) => who === -1 || who === i))
  const costs = rows.map((r) => sum(r.map((v) => v.cost)))
  const total = sum(costs)
  const ceiling = Math.ceil(Math.max(...costs) * 1.18)
  const current = focus ?? days - 1
  const daysAgo = zh
    ? `${days - 1 - current} 天前`
    : `${days - 1 - current}d ago`
  const count = sum(rows.flat().map((e) => e.count))
  const tokens = sum(rows.flat().map((e) => e.tokens))
  const metric = zh
    ? ['总费用', '请求次数', 'Token 用量']
    : ['Spend', 'Requests', 'Tokens']
  return (
    <section id='usage' className='sheet'>
      <div className='layout section'>
        <p className='eyebrow'>03　{zh ? '用量分析　·　' : ''}Usage</p>
        <div className='spread'>
          <h2>
            {zh ? '哪把密钥用得最多？' : 'Which key accounts for the spend?'}
          </h2>
          <div className='tools'>
            <PublicPicker
              label={zh ? '按密钥筛选' : 'Filter by key'}
              value={who}
              change={choose}
              active={who !== -1}
              options={[
                {
                  value: -1,
                  label: zh ? '全部密钥' : 'All keys',
                  icon: Layers,
                },
                ...members.map((p, i) => ({
                  value: i,
                  label: p.key,
                  icon: KeyRound,
                })),
              ]}
            />
            <div className='switches'>
              {[7, 30].map((d) => (
                <button
                  type='button'
                  key={d}
                  aria-pressed={d === days}
                  onClick={() => {
                    inspect(null)
                    period(d)
                  }}
                >
                  {zh ? `近 ${d} 天` : `${d} days`}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className='fine'>
          {zh
            ? '示例数据，选取一把密钥查看它的每日开销。图中最后一天为今天。'
            : 'Sample data. Filter by key to see its daily costs through today.'}
        </p>
        <div className='ledger'>
          <div className='trend'>
            <div className='metrics'>
              {[
                money(total),
                count.toLocaleString('en-US'),
                tokens.toLocaleString('en-US'),
              ].map((v, i) => (
                <div key={metric[i]}>
                  {metric[i]}
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <div className='spread chart-caption'>
              <span>{zh ? '每日费用' : 'Daily spend'}</span>
              <b>
                {current === days - 1 ? localize('今天', 'Today') : daysAgo}　
                {money(costs[current])}
              </b>
            </div>
            <div className='chart' key={`${who}-${days}`}>
              <div className='axis'>
                {[1, 0.5, 0].map((n) => (
                  <span key={n}>¥{n * ceiling}</span>
                ))}
              </div>
              <div className='bars'>
                {costs.map((c, i) => (
                  <button
                    type='button'
                    key={`day-${days - i}`}
                    aria-label={`${
                      zh ? `第 ${i + 1} 天` : `Day ${i + 1}`
                    } ${money(c)}`}
                    aria-pressed={current === i}
                    onMouseEnter={() => inspect(i)}
                    onFocus={() => inspect(i)}
                    onClick={() => inspect(i)}
                  >
                    <i
                      style={{
                        height: `${(c / ceiling) * 100}%`,
                        animationDelay: `${i * 12}ms`,
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className='spread axis-foot'>
              <span>{zh ? `${days - 1} 天前` : `${days - 1}d ago`}</span>
              <span>{zh ? '今天' : 'Today'}</span>
            </div>
          </div>
          <div className='breakdown'>
            <div className='spread'>
              <b>{zh ? '各模型费用占比' : 'Spend by model'}</b>
              <span>{zh ? '示例' : 'Sample'}</span>
            </div>
            {members.map((p, i) => {
              const cost =
                who !== -1 && who !== i
                  ? 0
                  : sum(daily.slice(-days).map((r) => r[i].cost))
              const percent = (cost / total) * 100
              return (
                <div className='fraction' key={p.key}>
                  <div className='spread'>
                    <span>
                      <Mark model={models[p.model]} />
                      {models[p.model].name}
                    </span>
                    <strong>{percent.toFixed(1)}%</strong>
                  </div>
                  <div>
                    <i
                      style={{
                        width: `${percent}%`,
                        background: ['#c96442', '#456f63', '#a68152'][i],
                      }}
                    />
                  </div>
                  <small>
                    {p.key}　/　{money(cost)}
                  </small>
                </div>
              )
            })}
            <Link to='/usage-logs'>
              {zh ? '核对调用记录' : 'Open usage logs'} ↗
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

// A separate engraved motif for each project. The SVG stays static while the
// spending limit changes, so updating a key only animates its meter.
const Engraving = memo(function Engraving({ index }: { index: number }) {
  return (
    <svg
      className='engraving'
      aria-hidden='true'
      viewBox='-100 -100 200 200'
      stroke='currentColor'
      strokeWidth='.87'
      fill='none'
    >
      {Array.from({ length: 46 }, (_, n) => {
        const t = n / 45
        if (index === 0) {
          return (
            <ellipse
              key={n}
              rx={85 - 19 * t}
              ry={29 + 9 * t}
              transform={`rotate(${180 * t - 20}) translate(8 0)`}
            />
          )
        }
        if (index === 1) {
          return (
            <rect
              key={n}
              x='-64'
              y='-64'
              width='128'
              height='128'
              rx='15'
              transform={`rotate(${115 * t}) scale(${1.09 - t * 0.69})`}
            />
          )
        }
        return (
          <path
            key={n}
            d='M-88 0Q-27 -17 0 -86Q18 -21 90 0Q26 21 0 89Q-19 26 -88 0Z'
            transform={`rotate(${105 * t + 8}) scale(${1.07 - t * 0.66})`}
          />
        )
      })}
    </svg>
  )
})
const glyphs = {
  key: 'M14 11a5 5 0 1 0-1-1L3 20v2h4v-3h3v-3h2l3-4M17 7h.01',
  model: 'm12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  source:
    'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  time: 'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M12 6v6l4 2',
  check: 'm5 12 4 4L19 6',
  cross: 'm6 6 12 12M6 18 18 6',
  reset: 'M3 4v6h6M3.5 10a9 9 0 1 1 1.3 7',
  pause: 'M8 5v14M16 5v14',
  play: 'm7 5 11 7-11 7Z',
  minus: 'M5 12h14',
}
function LineIcon({
  name,
  size = 18,
}: {
  name: keyof typeof glyphs
  size?: number
}) {
  return (
    <svg
      aria-hidden='true'
      width={size}
      height={size}
      fill='none'
      stroke='currentColor'
      strokeWidth='1.7'
      strokeLinecap='round'
      strokeLinejoin='round'
      viewBox='0 0 24 24'
    >
      <path d={glyphs[name]} />
    </svg>
  )
}
const initialKeys = () =>
  members.map((p) => ({ ...p, enabled: true, rules: [true, true, false] }))
type DemoKey = ReturnType<typeof initialKeys>[number]
const balance = (item: DemoKey) => Math.max(0, item.cap - item.used)
function ProjectCard({
  item,
  index,
  active,
  onSelect,
}: {
  item: DemoKey
  index: number
  active: boolean
  onSelect: () => void
}) {
  const { zh, localize } = usePublicCopy()
  const spentLabel = zh ? '已使用' : 'Spent'
  const limitLabel = zh ? '额度用尽' : 'Limit reached'
  const usageLabel = balance(item) === 0 ? limitLabel : spentLabel
  const spent = Math.min(100, (item.used / item.cap) * 100)
  return (
    <button
      type='button'
      className='project-print'
      data-project={index}
      aria-pressed={active}
      onClick={onSelect}
    >
      <Engraving index={index} />
      <span className='print-id'>
        <LineIcon name='key' size={16} />
        {item.key}
      </span>
      <strong>{zh ? item.cn : item.job}</strong>
      <span className='print-owner'>{item.owner}</span>
      <span className='print-check' aria-hidden='true'>
        {active && <LineIcon name='check' size={16} />}
      </span>
      <span className='print-figures'>
        <span>{!item.enabled ? localize('已停用', 'Paused') : usageLabel}</span>
        <span>
          ¥{item.used} <small>/ ¥{item.cap}</small>
        </span>
      </span>
      <span className='print-bar'>
        <i style={{ width: `${spent}%` }} />
      </span>
    </button>
  )
}
const symbols = ['key', 'model', 'source', 'time'] as const
function Trace({
  entry,
  test,
  onRule,
}: {
  entry: DemoKey
  test: number
  onRule: (n: number) => void
}) {
  const { zh, localize } = usePublicCopy()
  const model = models[entry.model].name
  const requestModel =
    test === 1 ? models[(entry.model + 1) % members.length].name : model
  const statuses = zh
    ? ['密钥与额度', '调用模型', '请求来源', '有效期限']
    : ['Key & quota', 'Model', 'Network', 'Expiry']
  const values = [
    !entry.enabled
      ? localize('密钥已停用', 'Key disabled')
      : localize('剩余 ¥', '¥') + balance(entry) + (zh ? '' : ' left'),
    requestModel,
    test === 2
      ? localize('外部网络', 'Offsite')
      : localize('办公网络', 'Office'),
    test === 3
      ? localize('演示结束后', 'After demo')
      : localize('演示期间', 'During demo'),
  ]
  const restrictions = zh
    ? [`仅限 ${model}`, '仅限办公网络', '演示结束时失效']
    : [`${model} only`, 'Office only', 'Expire after demo']
  // Scenario zero is a normal request. Each other scenario challenges one rule.
  const failedRule = test > 0 && entry.rules[test - 1] ? test : -1
  const blocked = !entry.enabled || !balance(entry) ? 0 : failedRule
  const allowed = zh
    ? `请求符合当前密钥的规则，可发送至 ${requestModel}。`
    : `This request can reach ${requestModel} under the current rules.`
  const messages = zh
    ? [
        !entry.enabled
          ? '这把密钥已停用，可以回到项目卡重新启用。'
          : '已使用的金额达到额度上限。调高项目额度后再试。',
        `这把密钥只能调用 ${model}，本次请求使用了 ${requestModel}。`,
        '请求来自外部网络，当前密钥仅允许办公网络访问。',
        '演示已结束，这把临时密钥已过期。',
      ]
    : [
        !entry.enabled
          ? 'This key is disabled. Re-enable it in the project settings.'
          : 'The spending limit has been reached. Raise the project limit to try again.',
        `This key only allows ${model}. The request uses ${requestModel}.`,
        'An offsite request cannot use an office-only key.',
        'The demo has ended and this temporary key has expired.',
      ]
  return (
    <>
      <ol className='check-path'>
        {statuses.map((name, i) => {
          const failure = i === blocked ? 'stop' : 'skip'
          const state = blocked < 0 || i < blocked ? 'pass' : failure
          const label = (
            zh
              ? { pass: '通过', stop: '拦截', skip: '未执行' }
              : { pass: 'Passed', stop: 'Blocked', skip: 'Skipped' }
          )[state]
          const icon = (
            { pass: 'check', stop: 'cross', skip: 'minus' } as const
          )[state]
          return (
            <li key={name} data-state={state}>
              <div className='check-station'>
                <div className='check-symbol'>
                  <LineIcon name={symbols[i]} size={25} />
                  <span role='img' aria-label={label}>
                    <LineIcon name={icon} size={14} />
                  </span>
                </div>
                {i < 3 && (
                  <div className='check-line' aria-hidden='true'>
                    {state === 'pass' && (
                      <i
                        key={`${entry.key}-${test}-${blocked}`}
                        style={{ animationDelay: `${i * 0.34}s` }}
                      />
                    )}
                  </div>
                )}
              </div>
              <div className='check-caption'>
                <h3>{name}</h3>
                <p>{values[i]}</p>
                {i === 0 ? (
                  <a href='#access'>
                    {zh ? '调整项目额度' : 'Edit project limit'} ↑
                  </a>
                ) : (
                  <button
                    type='button'
                    className='rule-choice'
                    aria-pressed={entry.rules[i - 1]}
                    onClick={() => onRule(i - 1)}
                  >
                    <span>
                      {entry.rules[i - 1] && (
                        <LineIcon name='check' size={14} />
                      )}
                    </span>
                    {restrictions[i - 1]}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <div
        className='trace-result'
        data-denied={blocked >= 0}
        aria-live='polite'
      >
        <strong>
          <LineIcon name={blocked < 0 ? 'check' : 'cross'} size={20} />
          {blocked < 0
            ? localize('允许调用', 'Allowed')
            : localize('请求被拦截', 'Blocked')}
        </strong>
        <span>{blocked < 0 ? allowed : messages[blocked]}</span>
      </div>
    </>
  )
}
export function Permissions() {
  const { zh, localize } = usePublicCopy()
  const [chosen, pick] = useState(0)
  const [keys, update] = useState(initialKeys)
  const [test, simulate] = useState(2)
  const entry = keys[chosen]
  function edit(patch: Partial<DemoKey>) {
    update((prev) =>
      prev.map((k, i) => (i === chosen ? { ...k, ...patch } : k))
    )
  }
  function reset() {
    update(initialKeys())
    simulate(2)
    pick(0)
  }
  const scenarios = zh
    ? ['常规调用', '改用其他模型', '从外网访问', '演示结束后']
    : ['Standard', 'Different model', 'Offsite', 'After demo']
  return (
    <>
      <section id='access' className='layout section allocations'>
        <p className='eyebrow'>
          04　{zh ? '团队与项目　·　' : ''}Project budgets
        </p>
        <div className='spread allocations-header'>
          <h2>{zh ? '按项目分配调用预算' : 'Set a budget for each project'}</h2>
          <button type='button' className='reset-demo' onClick={reset}>
            <LineIcon name='reset' size={15} />
            {zh ? '重置演示' : 'Reset demo'}
          </button>
        </div>
        <p className='fine'>
          {zh
            ? '选中项目，调整额度或暂停密钥。改动仅对本页演示生效。'
            : 'Choose a project to adjust its limit or pause its key. Changes only affect this demo.'}
        </p>
        <div
          className='project-prints'
          role='group'
          aria-label={zh ? '选择项目' : 'Choose a project'}
        >
          {keys.map((item, index) => (
            <ProjectCard
              key={item.key}
              item={item}
              index={index}
              active={chosen === index}
              onSelect={() => pick(index)}
            />
          ))}
        </div>
        <div className='limit-strip' data-project={chosen}>
          <div>
            <code>{entry.key}</code>
            <span>{entry.owner}</span>
          </div>
          <label>
            <span>{zh ? '额度上限' : 'Limit'}</span>
            <input
              type='range'
              min='50'
              max='750'
              step='10'
              value={entry.cap}
              aria-valuetext={`¥${entry.cap}`}
              onChange={(e) => edit({ cap: Number(e.target.value) })}
            />
            <b>¥{entry.cap}</b>
          </label>
          <div className='limit-balance'>
            {zh ? '剩余' : 'Left'} <b>¥{balance(entry)}</b>
          </div>
          <button
            type='button'
            className='key-state'
            onClick={() => edit({ enabled: !entry.enabled })}
          >
            <LineIcon name={entry.enabled ? 'pause' : 'play'} size={15} />
            {entry.enabled
              ? localize('暂停密钥', 'Pause key')
              : localize('启用密钥', 'Enable key')}
          </button>
          <a href='#security'>{zh ? '检查权限' : 'Test access'} ↓</a>
        </div>
      </section>
      <section id='security' className='sheet'>
        <div className='layout section inspector'>
          <p className='eyebrow'>
            05　{zh ? '访问控制　·　' : ''}Request checks
          </p>
          <div className='spread inspector-title'>
            <h2>{zh ? '一次调用，四项检查' : 'One request, four checks'}</h2>
            <div className='project-picker'>
              <span>{zh ? '项目密钥' : 'Project key'}</span>
              <PublicPicker
                label={zh ? '项目密钥' : 'Project key'}
                value={chosen}
                change={pick}
                active={false}
                showIcon={false}
                options={keys.map((m, value) => ({
                  value,
                  label: `${m.key} · ${m.owner}`,
                  icon: KeyRound,
                }))}
              />
            </div>
          </div>
          <p className='fine'>
            {zh
              ? '选一个调用场景，勾选需要的限制。请求一旦被拦截，后续检查就会跳过。'
              : 'Choose a scenario and check the rules to apply. The simulation stops at the first failed check.'}
          </p>
          <div
            className='request-tabs'
            role='group'
            aria-label={zh ? '模拟请求' : 'Sample request'}
          >
            {scenarios.map((s, code) => (
              <button
                type='button'
                key={s}
                aria-pressed={test === code}
                onClick={() => simulate(code)}
              >
                {s}
              </button>
            ))}
          </div>
          <Trace
            entry={entry}
            test={test}
            onRule={(n) =>
              edit({ rules: entry.rules.map((v, k) => (n === k ? !v : v)) })
            }
          />
        </div>
      </section>
    </>
  )
}
