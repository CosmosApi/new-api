import { Link } from '@tanstack/react-router'
import { useState, useRef } from 'react'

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
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { usePublicCopy, usePublicLanguage } from '@/hooks/use-public-language'
import { PICO_ROUTER_V1 } from '@/lib/constants'

import { Prices } from './catalog'
import { models } from './models'

const examples = {
  Python: `import os
from openai import OpenAI

client = OpenAI(
    base_url=os.environ["PICO_BASE_URL"],
    api_key=os.environ["PICO_API_KEY"],
)

reply = client.chat.completions.create(
    model=os.environ["PICO_MODEL"],
    messages=[{"role": "user", "content": "Hello!"}],
)
print(reply.choices[0].message.content)`,
  'Node.js': `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: process.env.PICO_BASE_URL,
  apiKey: process.env.PICO_API_KEY,
});

const reply = await client.chat.completions.create({
  model: process.env.PICO_MODEL,
  messages: [{ role: "user", content: "Hello!" }],
});
console.log(reply.choices[0].message.content);`,
  cURL: `curl "${'${PICO_BASE_URL%/}'}/chat/completions" \\
  -H "Authorization: Bearer $PICO_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "'"${'$PICO_MODEL'}"'",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`,
}
type Example = keyof typeof examples
export function Copy({ value, label }: { value: string; label?: string }) {
  const { zh, localize } = usePublicCopy()
  const { copiedText, copyToClipboard } = useCopyToClipboard({
    notify: false,
    resetAfterMs: 1700,
  })
  const copied = copiedText === value
  const copyLabel = zh ? '复制代码' : 'Copy code'
  return (
    <button
      className='copy'
      type='button'
      onClick={async () => {
        if (!(await copyToClipboard(value))) {
          window.prompt(zh ? '复制以下内容' : 'Copy the text below', value)
        }
      }}
    >
      <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={1.8}
        width='16'
        height='16'
      >
        <rect x='9' y='9' width='12' height='12' rx='2' />
        <path d='M16 6V5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2h1' />
      </svg>
      {copied ? localize('已复制', 'Copied') : (label ?? copyLabel)}
    </button>
  )
}
export function Setup() {
  const zh = usePublicLanguage() === 'zh'
  return (
    <section className='section split layout' id='setup'>
      <div>
        <p className='eyebrow'>{zh ? '06　接入示例' : '06'}　·　Quickstart</p>
        <h2>{zh ? '发出第一条请求' : 'Start with a hello.'}</h2>
        <p className='intro'>
          {zh
            ? '在本地配置好地址、密钥和模型 ID，再选一种你熟悉的语言。收到回复后，换一个模型 ID，就能比较同一条消息的不同回答。'
            : 'Test the connection in your terminal before updating your app. All three examples read the same environment variables.'}
        </p>
        <dl className='variables'>
          <dt>PICO_BASE_URL</dt>
          <dd>
            {zh
              ? '填写以下地址，保留末尾的 /v1。'
              : 'Use this address, including /v1.'}{' '}
            <code>{PICO_ROUTER_V1}</code>
          </dd>
          <dt>PICO_API_KEY</dt>
          <dd>
            {zh
              ? '为当前项目创建密钥，保存在服务端环境里。'
              : 'Create a key for this project and keep it on the server.'}{' '}
            <Link to='/keys'>{zh ? '管理密钥' : 'Manage keys'} ↗</Link>
          </dd>
          <dt>PICO_MODEL</dt>
          <dd>
            {zh
              ? '从模型广场复制支持 Chat Completions 的模型 ID。'
              : 'Copy a model ID that supports Chat Completions.'}{' '}
            <Link to='/pricing'>{zh ? '选模型' : 'Browse models'} ↗</Link>
          </dd>
        </dl>
      </div>
      <Examples />
    </section>
  )
}

function codeLines(code: string) {
  return Array.from(
    code.matchAll(/^.*$/gm),
    ({ 0: line, index: offset }, i) => {
      const tokens = [
        ...line.matchAll(
          /"[^"]*"|\b(?:import|from|new|const|await|curl|print)\b|./g
        ),
      ]
      return (
        <span key={offset}>
          <i>{String(i + 1).padStart(2, '0')}</i>
          {tokens.map(({ 0: token, index }) => {
            if (token.length === 1) return token
            return (
              <span
                key={index}
                className={token.startsWith('"') ? 'str' : 'kw'}
              >
                {token}
              </span>
            )
          })}
          {'\n'}
        </span>
      )
    }
  )
}

export function Examples() {
  const { zh, localize } = usePublicCopy()
  const [tab, setTab] = useState<Example>('Python')
  return (
    <div className='terminal'>
      <div className='code-tabs'>
        {(Object.keys(examples) as Example[]).map((name) => (
          <button
            type='button'
            key={name}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
        <Copy value={examples[tab]} />
      </div>
      <pre tabIndex={0}>
        <code>{codeLines(examples[tab])}</code>
      </pre>
      <div className='command'>
        <span>{zh ? '运行前' : 'Before running'}</span>
        <code>
          {
            {
              Python: 'pip install openai',
              'Node.js': 'npm install openai',
              cURL: localize('确认已安装 curl', 'Check that curl is installed'),
            }[tab]
          }
        </code>
      </div>
    </div>
  )
}
export function Cost() {
  const { zh, localize } = usePublicCopy()
  const rateUnit = zh ? '¥ / 百万 tokens' : '¥ / 1M tokens'
  const units = [
    'tokens',
    'tokens',
    rateUnit,
    rateUnit,
    zh ? '次' : 'calls',
    rateUnit,
  ]
  const tasks = [
    { zh: '工单分类', en: 'Triage', tokens: ['400', '40'] },
    { zh: '文档摘要', en: 'Summaries', tokens: ['3200', '400'] },
    { zh: '代码审查', en: 'Code review', tokens: ['1200', '300'] },
  ]
  const [selected, select] = useState(0)
  const [hitRate, setHitRate] = useState(0)
  const calculator = useRef<HTMLDivElement>(null)
  const [fields, setFields] = useState([
    ...tasks[2].tokens,
    ...models[0].price.slice(0, 2).map(String),
    '1000',
    String(models[0].price[2]),
  ])
  function pick(index: number) {
    select(index)
    setFields([
      ...fields.slice(0, 2),
      ...models[index].price.slice(0, 2).map(String),
      fields[4],
      String(models[index].price[2]),
    ])
    calculator.current?.scrollIntoView({ block: 'center' })
  }
  const [input, output, read, write, calls, cacheRead] = fields.map(Number)
  const effectiveRead =
    (read * (100 - hitRate)) / 100 + (cacheRead * hitRate) / 100
  const values = [
    (input * effectiveRead * calls) / 1e6,
    (output * write * calls) / 1e6,
  ]
  const total = values[0] + values[1]
  const ok = fields.every(
    (s, i) =>
      s !== '' &&
      Number(s) >= 0 &&
      Number(s) <= 1e9 &&
      (![0, 1, 4].includes(i) || Number.isInteger(Number(s)))
  )
  const fmt = (v: number) =>
    ok
      ? `¥${v.toLocaleString(zh ? 'zh-CN' : 'en', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 6,
        })}`
      : '—'
  const labels = zh
    ? [
        '每次输入',
        '每次输出',
        '输入单价',
        '输出单价',
        '请求次数',
        '缓存读取单价',
      ]
    : [
        'Input per call',
        'Output per call',
        'Input rate',
        'Output rate',
        'Requests',
        'Cache read rate',
      ]
  return (
    <section className='cost-band' id='pricing'>
      <div className='layout section'>
        <Prices selected={selected} pick={pick} />
        <div className='split calculator' ref={calculator} id='calculator'>
          <div>
            <h3>{zh ? '一批请求要花多少钱？' : 'What will the batch cost?'}</h3>
            <p className='intro'>
              {zh
                ? '试着切换下面的任务，比较同样一千次调用的花费。也可以用项目里的实际用量和模型单价，估算下一批请求的费用。'
                : 'Compare a thousand support tickets with a thousand code reviews. Pick a sample or enter your own token counts and rates.'}
            </p>
            <div
              className='presets'
              role='group'
              aria-label={zh ? '用量示例' : 'Token examples'}
            >
              {tasks.map((t) => (
                <button
                  type='button'
                  key={t.en}
                  aria-pressed={t.tokens.every((v, i) => fields[i] === v)}
                  onClick={() => setFields([...t.tokens, ...fields.slice(2)])}
                >
                  {zh ? t.zh : t.en}
                </button>
              ))}
            </div>
            <div className='estimate'>
              <small>{zh ? '整批预估费用' : 'Estimated total'}</small>
              <output aria-live='polite'>{fmt(total)}</output>
              <div className='meter' data-empty={!ok || !total}>
                <span
                  style={{
                    width: `${ok && total ? (values[0] / total) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className='legend'>
                <span>
                  {zh ? '输入' : 'Input'} {fmt(values[0])}
                </span>
                <span>
                  {zh ? '输出' : 'Output'} {fmt(values[1])}
                </span>
              </div>
            </div>
          </div>
          <div className='rates'>
            <div className='slip-head'>
              <span>{zh ? '用量与单价' : 'Usage and rates'}</span>
              <span>
                {selected >= 0
                  ? models[selected].name
                  : localize('自定义单价', 'Custom rates')}
              </span>
            </div>
            {labels.map((text, i) => (
              <label key={text}>
                <span>{text}</span>
                <span className='num'>
                  <input
                    type='number'
                    min={0}
                    max={1e9}
                    step={i === 2 || i === 3 || i === 5 ? 'any' : 1}
                    value={fields[i]}
                    onChange={(e) => {
                      if (i === 2 || i === 3 || i === 5) select(-1)
                      setFields(
                        fields.map((s, k) => (k === i ? e.target.value : s))
                      )
                    }}
                  />
                  <small>{units[i]}</small>
                </span>
              </label>
            ))}
            <label className='cache-slider'>
              <span className='spread'>
                {zh ? '输入缓存命中比例' : 'Share of cached input'}{' '}
                <b>{hitRate}%</b>
              </span>
              <input
                type='range'
                min='0'
                max='100'
                step='1'
                value={hitRate}
                onChange={(e) => setHitRate(Number(e.target.value))}
              />
            </label>
            <p>
              {!ok
                ? localize(
                    '请输入 0 到 10 亿之间的数，请求次数和 token 数须为整数。',
                    'Enter values between 0 and 1 billion. Use whole numbers for tokens and requests.'
                  )
                : localize(
                    '示例试算包含普通输入、缓存读取和输出，未计入缓存写入、工具调用或阶梯价格。',
                    'Sample estimate for uncached input, cache reads and output. Excludes cache writes, tools and tiered pricing.'
                  )}
            </p>
            <Link to='/pricing'>
              {zh ? '核对模型和分组价格' : 'Check model and group rates'} ↗
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
const faqs = [
  [
    '已有的 OpenAI SDK 还能用吗？',
    'Can I keep my OpenAI SDK?',
    '如果 SDK 允许设置 Base URL，就可以先用上方示例验证。流式返回、图片输入和工具调用需要目标模型与接口同时支持。',
    'If you can set a base URL, start with the example above. Streaming, images and tools require support from both the endpoint and the selected model.',
  ],
  [
    '在模型广场能看到，为什么密钥调用不了？',
    'Why can’t my key call a listed model?',
    '先对照模型 ID，再查看密钥所属分组和允许的模型列表。目录里可见的模型，当前密钥未必有权调用。',
    'Check the exact ID, the group assigned to your key and the allowed models. Catalog visibility alone does not grant access.',
  ],
  [
    '收到 401 时先检查哪里？',
    'Where should I start with a 401?',
    '先确认密钥有效，再核对客户端的认证方式。上面的 OpenAI 示例使用 Authorization: Bearer，Anthropic SDK 的 api_key 参数对应 x-api-key 请求头。',
    'Check that your key is active and the client sends the right header. The OpenAI examples above use Authorization: Bearer. The Anthropic SDK sends api_key in the x-api-key header.',
  ],
  [
    '模型返回 429，应该马上重试吗？',
    'Should I retry a 429 immediately?',
    '先看错误信息来自网关还是上游。若响应给出 Retry-After，按提示等待。否则降低并发，拉开重试间隔，并设置重试次数上限。',
    'Identify whether the gateway or upstream returned the error. Honor Retry-After if provided. Otherwise reduce concurrency and space out a limited number of retries.',
  ],
  [
    '为什么账单和试算结果有差别？',
    'Why does the bill differ from my estimate?',
    '试算使用平均用量和预设的缓存命中比例。对账时，请按请求时间找到对应记录，再核对分组、缓存读写和模型当时的计费规则。',
    'The estimate uses average token counts and an assumed cache hit rate. Find the call by time and compare its group, cache usage and the pricing rules in effect then.',
  ],
  [
    '怎样在两个模型之间切换？',
    'How do I switch models?',
    '保留地址和密钥，修改请求里的 model 字段。先确认两个模型都支持当前接口和需要的参数。',
    'Keep the same endpoint and key. Change the model field after checking endpoint and parameter support.',
  ],
  [
    '演示结束后，怎样收回临时访问权限？',
    'How can I end access after a demo?',
    '提前为演示创建一把独立密钥，并设置有效期。也可以随时在密钥管理页停用它。',
    'Use a dedicated key with an expiry date. You can also disable it in the keys panel.',
  ],
  [
    '缓存读取单价怎么用？',
    'What does cache read pricing mean?',
    '缓存命中的部分按模型的缓存规则计算。将试算器中的命中比例设为 30%，输入量的三成会按缓存读取价计算，其余七成按普通输入价计算。',
    'Cached tokens may have their own rate. At a 30% hit rate, 30% of input is priced at the cache read rate and 70% at the regular input rate.',
  ],
  [
    '如何区分不同项目的开销？',
    'How do I compare project costs?',
    '为每个项目使用独立密钥。选择相同时间段，按密钥筛选调用记录，再查看模型用量和费用。',
    'Give each project a distinct key. Filter usage logs by key over the same dates and compare usage and costs.',
  ],
]
const groups = [1, 2, 1, 1, 3, 1, 2, 3, 3]
export function FAQ() {
  const [category, setCategory] = useState(0)
  const zh = usePublicLanguage() === 'zh'
  return (
    <section id='faq' className='layout section questions'>
      <div>
        <p className='eyebrow'>
          {zh ? '07　常见问题' : '07'}　·　Troubleshooting
        </p>
        <h2>{zh ? '接入前后，常见的疑问' : 'Common questions'}</h2>
        <div className='switches faq-tabs'>
          {(zh
            ? ['全部', '接入', '权限', '费用']
            : ['All', 'Setup', 'Access', 'Costs']
          ).map((t, i) => (
            <button
              type='button'
              aria-pressed={category === i}
              key={t}
              onClick={() => setCategory(i)}
            >
              {t}
            </button>
          ))}
        </div>
        <Link to='/docs'>{zh ? '阅读完整文档' : 'Read the docs'} ↗</Link>
      </div>
      <div>
        {faqs
          .filter((_, i) => !category || groups[i] === category)
          .map(([q, qen, a, aen]) => (
            <details name='issues' key={q}>
              <summary>{zh ? q : qen}</summary>
              <p>{zh ? a : aen}</p>
            </details>
          ))}
      </div>
    </section>
  )
}
