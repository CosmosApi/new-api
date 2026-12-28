import { Link, useNavigate, useLocation } from '@tanstack/react-router'

import { PublicLayout } from '@/components/layout'
import { PublicFusionFooter } from '@/components/layout/components/public-fusion-footer'
import { PageTransition } from '@/components/page-transition'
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
import { usePublicLanguage } from '@/hooks/use-public-language'
import { PICO_ROUTER_ORIGIN, PICO_ROUTER_V1 } from '@/lib/constants'
import { useAuthStore } from '@/stores/auth-store'

type SectionId =
  | 'start'
  | 'connect'
  | 'protocols'
  | 'clients'
  | 'production'
  | 'help'

const sections: { id: SectionId; zh: string; en: string; note: string }[] = [
  { id: 'start', zh: '开始使用', en: 'Getting started', note: '01' },
  { id: 'connect', zh: '地址选择', en: 'Endpoint selection', note: '02' },
  { id: 'protocols', zh: 'API 与协议', en: 'API and protocols', note: '03' },
  { id: 'clients', zh: '客户端配置', en: 'Clients', note: '04' },
  { id: 'production', zh: '上线前检查', en: 'Before production', note: '05' },
  { id: 'help', zh: '帮助与支持', en: 'Help and support', note: '06' },
]

const curlExample = `curl ${PICO_ROUTER_V1}/chat/completions \\
  -H "Authorization: Bearer $PICO_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "'"$PICO_MODEL"'",
    "messages": [{"role": "user", "content": "只回复 OK"}],
    "max_tokens": 16
  }'`

const modelsResponse = `{
  "object": "list",
  "data": [
    {
      "id": "your-model-id",
      "object": "model",
      "owned_by": "provider-name"
    }
  ]
}`

const chatResponse = `{
  "id": "chatcmpl-example",
  "object": "chat.completion",
  "created": 1760000000,
  "model": "your-model-id",
  "choices": [
    {
      "index": 0,
      "message": {"role": "assistant", "content": "OK"},
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 12,
    "completion_tokens": 2,
    "total_tokens": 14
  }
}`

function CopyButton({ value, zh }: { value: string; zh: boolean }) {
  const { copiedText, copyToClipboard } = useCopyToClipboard({
    notify: false,
    resetAfterMs: 1400,
  })
  const copied = copiedText === value
  const label = zh ? '复制' : 'Copy'
  const success = zh ? '已复制' : 'Copied'
  return (
    <button
      className='docs-copy'
      type='button'
      onClick={async () => {
        if (!(await copyToClipboard(value))) {
          window.prompt(zh ? '复制下面的内容' : 'Copy this value', value)
        }
      }}
    >
      <span aria-hidden='true'>{copied ? '✓' : '⧉'}</span>
      {copied ? success : label}
    </button>
  )
}

function CodeWindow({
  children,
  label,
  zh,
}: {
  children: string
  label: string
  zh: boolean
}) {
  return (
    <div className='docs-code-window'>
      <div className='docs-code-head'>
        <span>
          <i /> <i /> <i /> {label}
        </span>
        <CopyButton value={children} zh={zh} />
      </div>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  )
}

function SectionTitle({
  index,
  eyebrow,
  title,
  body,
}: {
  index: string
  eyebrow: string
  title: string
  body: string
}) {
  return (
    <div className='docs-section-title'>
      <p className='docs-eyebrow'>
        <span>{index}</span> {eyebrow}
      </p>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  )
}

export function Docs() {
  const zh = usePublicLanguage() === 'zh'
  const isAuthenticated = useAuthStore((state) => !!state.auth.user)
  const hash = useLocation({ select: (location) => location.hash })
  const navigate = useNavigate()
  const active =
    sections.find(({ id }) => id === hash.replace(/^doc-/, ''))?.id ?? 'start'

  function select(id: SectionId) {
    void navigate({
      to: '/docs',
      hash: `doc-${id}`,
      replace: true,
      hashScrollIntoView: { behavior: 'smooth', block: 'start' },
    })
  }

  return (
    <PublicLayout showMainContainer={false}>
      <PageTransition
        appearance='public'
        id='top'
        className='pico-docs-shell mx-auto w-full'
      >
        <main className='pico-docs-page'>
          <div className='docs-hero wrap'>
            <p className='docs-breadcrumb'>
              {zh ? '开发者文档　/　文档中心' : 'Developer docs　/　Overview'}
            </p>
            <div className='docs-title-row'>
              <div className='docs-hero-copy'>
                <p className='docs-kicker'>
                  <span>PICO ROUTER</span>
                  <b>API DOCUMENTATION</b>
                </p>
                <h1>
                  {zh
                    ? 'Pico Router API 文档'
                    : 'Pico Router API documentation'}
                </h1>
                <p className='docs-lead'>
                  {zh
                    ? '这里记录从创建 API Key 到完成第一次模型调用所需的基础信息。你可以按章节阅读，也可以直接跳到接口、认证或错误码。'
                    : 'This guide covers the essentials from creating an API key to completing your first model call. Read it in order or jump directly to an endpoint, authentication, or error code.'}
                </p>
              </div>
              <dl className='docs-meta'>
                <div>
                  <dt>{zh ? '文档版本' : 'Version'}</dt>
                  <dd>v1.0</dd>
                </div>
                <div>
                  <dt>{zh ? '最后整理' : 'Updated'}</dt>
                  <dd>2026.12</dd>
                </div>
                <div>
                  <dt>{zh ? '接口协议' : 'Protocols'}</dt>
                  <dd>OpenAI / Anthropic</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className='docs-layout wrap'>
            <aside className='docs-rail'>
              <div className='docs-rail-label'>{zh ? '目录' : 'CONTENTS'}</div>
              <div className='docs-rail-group'>
                {zh ? '基础接入' : 'FOUNDATION'}
              </div>
              <nav aria-label={zh ? '文档路线' : 'Documentation map'}>
                {sections.map((section) => (
                  <button
                    key={section.id}
                    type='button'
                    className={active === section.id ? 'is-active' : ''}
                    onClick={() => select(section.id)}
                  >
                    <span>{section.note}</span>
                    <b>{zh ? section.zh : section.en}</b>
                    <i>↗</i>
                  </button>
                ))}
              </nav>
              <div className='docs-rail-group docs-rail-group-second'>
                {zh ? '参考与支持' : 'REFERENCE'}
              </div>
              <div className='docs-rail-links'>
                <a href='#api-map'>{zh ? '接口地图' : 'Endpoint map'}</a>
                <a href='#api-models'>
                  {zh ? '模型列表接口' : 'Models endpoint'}
                </a>
                <a href='#api-chat'>{zh ? '对话接口说明' : 'Chat endpoint'}</a>
                <a href='#api-errors'>{zh ? '错误码表' : 'Error codes'}</a>
                <a href='#doc-clients'>{zh ? '客户端配置' : 'Client setup'}</a>
                <a href='#doc-help'>
                  {zh ? '错误码与排障' : 'Errors and help'}
                </a>
              </div>
              <div className='docs-rail-card'>
                <span className='docs-rail-mark'>P</span>
                <p>
                  {zh
                    ? '建议先用测试 Key 完成一条非流式请求。'
                    : 'Start with a test key and one non-streaming request.'}
                </p>
                <Link to={isAuthenticated ? '/dashboard' : '/sign-in'}>
                  {zh ? '进入控制台' : 'Open console'} <span>→</span>
                </Link>
              </div>
            </aside>

            <div className='docs-main'>
              <section className='docs-section' id='doc-start'>
                <SectionTitle
                  index='01'
                  eyebrow={zh ? '开始使用' : 'GETTING STARTED'}
                  title={
                    zh
                      ? '获取 API Key 与首次调用'
                      : 'Get an API key and make your first call'
                  }
                  body={
                    zh
                      ? '第一次接入时，建议把问题拆成三个互相独立的验证。先验证身份，再验证权限，最后验证请求格式。这样即使调用失败，也能快速判断问题发生在哪一层。'
                      : 'For a first connection, split the work into three independent checks. Verify identity, then access, then request format. If the call fails, you will know which layer to inspect.'
                  }
                />
                <div className='docs-prose'>
                  <p>
                    {zh
                      ? 'Pico Router 的 API Key 代表一个可以被撤销和单独计量的调用身份。它不等于某个模型的永久权限，模型目录和分组规则仍然会影响实际可用范围。完成下面的流程后，你应该能回答三个问题：这把 Key 是否有效、它能看到哪些模型，以及一个最小请求是否可以正常结束。'
                      : 'A Pico Router API key is a revocable identity that can be measured separately. It does not grant permanent access to every model. After the flow below, you should be able to answer three questions: is the key valid, which models can it see, and can a small request finish normally?'}
                  </p>
                  <p>
                    {zh
                      ? '建议在开发环境中使用一把专用测试 Key。不要把真实生产 Key 写进浏览器代码、移动端包或公开仓库，因为客户端代码会被下载和反编译。'
                      : 'Use a dedicated test key during development. Do not place a production key in browser code, mobile bundles, or public repositories because client code can be downloaded and inspected.'}
                  </p>
                </div>
                <div className='docs-steps'>
                  <article>
                    <span>01</span>
                    <h3>{zh ? '创建一把 Key' : 'Create a key'}</h3>
                    <p>
                      {zh
                        ? '按项目命名，并设置模型、额度和有效期。密钥只放在服务端环境变量中。'
                        : 'Name it by project and set model, quota, and expiry. Keep it in server-side environment variables.'}
                    </p>
                    <code>PICO_API_KEY</code>
                  </article>
                  <article>
                    <span>02</span>
                    <h3>{zh ? '确认模型权限' : 'Check access'}</h3>
                    <p>
                      {zh
                        ? '调用模型列表，使用这把 Key 实际可见的模型 ID，不要只复制公开目录里的示例。'
                        : 'Read the model list available to this key. Do not rely only on a public catalog example.'}
                    </p>
                    <code>GET /v1/models</code>
                  </article>
                  <article>
                    <span>03</span>
                    <h3>{zh ? '发送最小请求' : 'Send a small call'}</h3>
                    <p>
                      {zh
                        ? '先验证正文和正常结束，再逐步加入流式输出、工具调用或多模态输入。'
                        : 'Verify content and a normal finish before adding streaming, tools, or multimodal input.'}
                    </p>
                    <code>POST /v1/chat/completions</code>
                  </article>
                </div>
                <div className='docs-callout'>
                  <span>↳</span>
                  <p>
                    {zh
                      ? '完成标准是同一条请求在客户端返回正文，并能在使用记录中找到对应模型、时间和用量。这个标准比单独看到一个 HTTP 200 更可靠，因为空响应、截断和错误路由也可能被某些客户端包装成成功。'
                      : 'A complete check means the client returns content and the usage log shows the same model, time, and usage. This is more reliable than looking at HTTP 200 alone, because empty output, truncation, or a wrong route can still be wrapped as success by a client.'}
                  </p>
                </div>
              </section>

              <section className='docs-section' id='doc-connect'>
                <SectionTitle
                  index='02'
                  eyebrow={zh ? '地址选择' : 'ENDPOINT SELECTION'}
                  title={zh ? '控制台与 API 地址' : 'Console and API URLs'}
                  body={
                    zh
                      ? '官网、控制台和 API 共用同一个域名。控制台地址用于浏览器访问，客户端的 Base URL 取决于它是否自动添加 /v1。'
                      : 'The site, console, and API share one domain. Open the console in a browser. Choose the API base URL according to whether your client adds /v1 automatically.'
                  }
                />
                <div className='docs-endpoints'>
                  <div>
                    <span>{zh ? '控制台' : 'CONSOLE'}</span>
                    <code>{PICO_ROUTER_ORIGIN}/dashboard</code>
                    <p>
                      {zh
                        ? '登录后管理密钥、查看用量和调用记录'
                        : 'Sign in to manage keys and view usage and request logs'}
                    </p>
                  </div>
                  <div>
                    <span>{zh ? 'API 根地址' : 'API ROOT'}</span>
                    <code>{PICO_ROUTER_ORIGIN}</code>
                    <p>
                      {zh
                        ? 'Anthropic SDK 和 Claude Code 会自动添加 /v1/messages'
                        : 'Anthropic SDKs and Claude Code append /v1/messages'}
                    </p>
                  </div>
                  <div className='is-highlight'>
                    <span>{zh ? '带版本的地址' : 'VERSIONED URL'}</span>
                    <code>{PICO_ROUTER_V1}</code>
                    <p>
                      {zh
                        ? 'OpenAI SDK 和 Codex CLI 的 Base URL 保留 /v1'
                        : 'Keep /v1 in the base URL for OpenAI SDKs and Codex CLI'}
                    </p>
                  </div>
                </div>
                <CodeWindow
                  label='environment'
                  zh={zh}
                >{`export PICO_BASE_URL="${PICO_ROUTER_V1}"
export PICO_API_KEY="sk-your-pico-key"
export PICO_MODEL="your-model-id"`}</CodeWindow>
                <div className='docs-notes'>
                  <h3>
                    {zh ? '认证头与路径规则' : 'Authentication and path rules'}
                  </h3>
                  <p>
                    {zh
                      ? 'OpenAI 兼容请求使用 Authorization: Bearer <API_KEY>。下方 Anthropic SDK 示例通过 x-api-key 传递密钥，Claude Code 示例通过 ANTHROPIC_AUTH_TOKEN 发送 Bearer 令牌。发送 JSON 请求体时设置 Content-Type: application/json。'
                      : 'OpenAI-compatible requests use Authorization: Bearer <API_KEY>. The Anthropic SDK examples use x-api-key. The Claude Code example uses ANTHROPIC_AUTH_TOKEN for Bearer authentication. Set Content-Type: application/json when sending a JSON body.'}
                  </p>
                  <h3>{zh ? '密钥保存位置' : 'Where to store the key'}</h3>
                  <p>
                    {zh
                      ? '本地开发可以使用 .env 文件，但应将它加入 .gitignore。部署到服务器时，优先使用平台的 Secret 管理功能。日志中只记录请求 ID、模型 ID 和状态码，不要记录 Authorization 头或完整请求正文。'
                      : 'A .env file is fine for local development, but add it to .gitignore. In deployment, prefer your platform secret manager. Log request IDs, model IDs, and status codes without logging the Authorization header or full request body.'}
                  </p>
                </div>
                <div className='docs-api-reference'>
                  <h3 id='api-map'>
                    {zh ? '常用接口速查' : 'Common endpoint map'}
                  </h3>
                  <p>
                    {zh
                      ? '表中的路径已包含 /v1，直接拼接在 API 根地址后面即可。若使用上面的 PICO_BASE_URL，只需追加 /models 等后续路径。可用接口取决于密钥权限、模型和渠道。'
                      : 'Each path below includes /v1. Append it to the API root. If you use PICO_BASE_URL above, append only the remaining path, such as /models. Availability depends on your key, model, and channel.'}
                  </p>
                  <table className='docs-table'>
                    <thead>
                      <tr>
                        <th>{zh ? '方法' : 'Method'}</th>
                        <th>{zh ? '路径' : 'Path'}</th>
                        <th>{zh ? '用途' : 'Purpose'}</th>
                        <th>{zh ? '返回' : 'Returns'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>GET</td>
                        <td>
                          <code>/v1/models</code>
                        </td>
                        <td>
                          {zh
                            ? '查询当前 Key 可见模型'
                            : 'List models visible to the key'}
                        </td>
                        <td>JSON</td>
                      </tr>
                      <tr>
                        <td>GET</td>
                        <td>
                          <code>/v1/models/:model</code>
                        </td>
                        <td>
                          {zh ? '查看单个模型元数据' : 'Read model metadata'}
                        </td>
                        <td>JSON</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/chat/completions</code>
                        </td>
                        <td>
                          {zh
                            ? '普通对话与兼容客户端'
                            : 'Chat and compatible clients'}
                        </td>
                        <td>JSON / SSE</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/responses</code>
                        </td>
                        <td>
                          {zh
                            ? 'Agent、工具和多轮响应'
                            : 'Agents, tools, and responses'}
                        </td>
                        <td>JSON / SSE</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/messages</code>
                        </td>
                        <td>
                          {zh ? 'Anthropic 消息接口' : 'Anthropic Messages'}
                        </td>
                        <td>JSON / SSE</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/images/generations</code>
                        </td>
                        <td>{zh ? '图片生成' : 'Image generation'}</td>
                        <td>URL / Base64</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/videos</code>
                        </td>
                        <td>{zh ? '提交视频任务' : 'Create video job'}</td>
                        <td>Task JSON</td>
                      </tr>
                      <tr>
                        <td>POST</td>
                        <td>
                          <code>/v1/embeddings</code>
                        </td>
                        <td>{zh ? '文本向量化' : 'Create embeddings'}</td>
                        <td>JSON</td>
                      </tr>
                    </tbody>
                  </table>
                  <h3 id='api-models'>GET /v1/models</h3>
                  <p>
                    {zh
                      ? '模型列表接口用于确认当前 API Key 的实际权限。公开的模型目录只适合了解平台提供的范围，不能替代这一步。调用成功后，从 data 数组中读取 id 字段，并将它作为后续请求的 model 值。不同 Key、分组或时间点可能返回不同结果，因此建议在部署检查和模型切换时重新读取。'
                      : 'The models endpoint shows what the current API key can actually use. A public catalog is useful for orientation, but it cannot replace this check. Read the id field from data and use it as the model value in later calls. Different keys, groups, or times may return different results, so read it again during deployment checks and model changes.'}
                  </p>
                  <dl className='docs-field-list'>
                    <div>
                      <dt>Authorization</dt>
                      <dd>
                        {zh
                          ? '本示例使用 Bearer <API_KEY>。'
                          : 'This example uses Bearer <API_KEY>.'}
                      </dd>
                    </div>
                    <div>
                      <dt>data[].id</dt>
                      <dd>
                        {zh
                          ? '后续请求使用的模型标识。请完整复制，不要自行改写。'
                          : 'The model identifier for later requests. Copy it exactly.'}
                      </dd>
                    </div>
                    <div>
                      <dt>data[].owned_by</dt>
                      <dd>
                        {zh
                          ? '用于识别模型来源的展示字段，不用于权限判断。'
                          : 'A display field for the model source, not an access decision.'}
                      </dd>
                    </div>
                  </dl>
                  <h4>{zh ? '响应示例' : 'Response example'}</h4>
                  <CodeWindow label='GET /v1/models · curl' zh={zh}>
                    {`curl ${PICO_ROUTER_V1}/models \\
  -H "Authorization: Bearer $PICO_API_KEY"`}
                  </CodeWindow>
                  <CodeWindow label='GET /v1/models · 200' zh={zh}>
                    {modelsResponse}
                  </CodeWindow>
                  <p className='docs-caption'>
                    {zh
                      ? '示例中的模型 ID 只是占位符。请始终使用当前 Key 返回的完整 id。'
                      : 'The model ID is a placeholder. Always use the complete id returned for the current key.'}
                  </p>
                  <h3 id='api-chat'>POST /v1/chat/completions</h3>
                  <p>
                    {zh
                      ? '对话接口接收一个消息数组，并返回模型生成的选择结果。第一次调用只需要 model、messages 和一个较小的 max_tokens。确认响应结构后，再根据业务需要加入 temperature、stream、工具或多模态内容。请求体字段会随协议变化，使用本接口时不要混入 Responses API 的字段。'
                      : 'The chat endpoint accepts a message array and returns one or more generated choices. For a first call, use only model, messages, and a small max_tokens value. Once the response shape is verified, add temperature, stream, tools, or multimodal content as needed. Request fields vary by protocol, so do not mix Responses API fields into this request.'}
                  </p>
                  <dl className='docs-field-list'>
                    <div>
                      <dt>model</dt>
                      <dd>
                        {zh
                          ? '必填。来自 /v1/models 的 id。'
                          : 'Required. An id returned by /v1/models.'}
                      </dd>
                    </div>
                    <div>
                      <dt>messages</dt>
                      <dd>
                        {zh
                          ? '必填。按顺序提供 role 与 content，通常从 system、user 开始。'
                          : 'Required. An ordered list of role and content pairs.'}
                      </dd>
                    </div>
                    <div>
                      <dt>stream</dt>
                      <dd>
                        {zh
                          ? '可选。默认 false。打开后需要按事件流读取增量内容。'
                          : 'Optional. Defaults to false. When enabled, read incremental events.'}
                      </dd>
                    </div>
                  </dl>
                  <h4 id='api-chat-params'>
                    {zh ? '请求参数表' : 'Request parameters'}
                  </h4>
                  <table className='docs-table'>
                    <thead>
                      <tr>
                        <th>{zh ? '参数' : 'Field'}</th>
                        <th>{zh ? '类型' : 'Type'}</th>
                        <th>{zh ? '必填' : 'Required'}</th>
                        <th>{zh ? '说明' : 'Description'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <code>model</code>
                        </td>
                        <td>string</td>
                        <td>{zh ? '是' : 'Yes'}</td>
                        <td>
                          {zh
                            ? '模型列表返回的完整 ID。'
                            : 'Complete ID from the models endpoint.'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>messages</code>
                        </td>
                        <td>array</td>
                        <td>{zh ? '是' : 'Yes'}</td>
                        <td>
                          {zh
                            ? '按顺序传入消息对象，至少包含一条 user 消息。'
                            : 'Ordered message objects with at least one user message.'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>max_tokens</code>
                        </td>
                        <td>integer</td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '限制可见输出长度。第一次验证建议使用较小值。'
                            : 'Limits visible output. Use a small value for the first check.'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>temperature</code>
                        </td>
                        <td>number</td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '控制采样变化。模型不支持时不要发送。'
                            : 'Controls sampling. Omit it when the model does not support it.'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>stream</code>
                        </td>
                        <td>boolean</td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '为 true 时返回 SSE 增量事件，默认为 false。'
                            : 'Returns SSE delta events when true. Defaults to false.'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>tools</code>
                        </td>
                        <td>array</td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '声明工具调用格式，需要目标模型支持。'
                            : 'Declares tools and requires model support.'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <h4 id='api-chat-response'>
                    {zh ? '响应示例' : 'Response example'}
                  </h4>
                  <CodeWindow label='POST /v1/chat/completions · 200' zh={zh}>
                    {chatResponse}
                  </CodeWindow>
                  <p className='docs-caption'>
                    {zh
                      ? '排障时同时检查 choices[0].message.content、finish_reason 和 usage。只有正文正常结束且日志出现对应请求，才算完成验证。'
                      : 'During troubleshooting, inspect choices[0].message.content, finish_reason, and usage together. A validation is complete only when content finishes normally and the matching request appears in logs.'}
                  </p>
                </div>
              </section>

              <section className='docs-section' id='doc-protocols'>
                <SectionTitle
                  index='03'
                  eyebrow={zh ? 'API 与协议' : 'API AND PROTOCOLS'}
                  title={zh ? '按协议选择接口' : 'Choose an API by protocol'}
                  body={
                    zh
                      ? '协议决定请求字段和响应形状，模型 ID 决定具体能力。两者是分开的：同一个模型可能支持多个兼容协议，而同一协议也可能对应多个模型。先按照现有 SDK 的数据结构选择接口，再从模型目录确认能力。'
                      : 'The protocol defines request fields and response shape. The model ID defines the capability. They are separate: one model can support multiple compatible protocols, and one protocol can serve many models. Choose the interface that matches your SDK, then confirm capabilities in the model catalog.'
                  }
                />
                <div className='docs-prose docs-prose-tight'>
                  <p>
                    {zh
                      ? '如果你的应用只需要一问一答、代码补全或简单的结构化输出，Chat Completions 是最容易验证的入口。Agent 需要更丰富的响应对象、工具调用或多轮状态时，再考虑 Responses。使用 Claude Code 或 Anthropic SDK 的项目则保持 Messages 结构，减少迁移时的字段改写。图片、视频和实时语音属于不同的任务形态，通常需要等待任务完成或处理流式事件。'
                      : 'For one-turn chat, code completion, or simple structured output, Chat Completions is the easiest entry point. Use Responses when an agent needs richer response objects, tools, or multi-turn state. Projects using Claude Code or the Anthropic SDK can keep the Messages shape. Images, videos, and realtime audio are different task types and often require polling or streaming events.'}
                  </p>
                </div>
                <div className='docs-protocols'>
                  <article>
                    <strong>01</strong>
                    <h3>Chat Completions</h3>
                    <p>
                      {zh
                        ? '文本问答、代码补全和兼容桌面客户端。'
                        : 'Text chat, code completion, and compatible desktop clients.'}
                    </p>
                    <code>POST /v1/chat/completions</code>
                  </article>
                  <article>
                    <strong>02</strong>
                    <h3>Responses</h3>
                    <p>
                      {zh
                        ? '适合 Agent、结构化输出和多轮响应。'
                        : 'For agents, structured output, and multi-turn responses.'}
                    </p>
                    <code>POST /v1/responses</code>
                  </article>
                  <article>
                    <strong>03</strong>
                    <h3>Claude Messages</h3>
                    <p>
                      {zh
                        ? '保留 Anthropic SDK 的消息结构和工具调用习惯。'
                        : 'Keep Anthropic SDK message and tool-call conventions.'}
                    </p>
                    <code>POST /v1/messages</code>
                  </article>
                  <article>
                    <strong>04</strong>
                    <h3>Media tasks</h3>
                    <p>
                      {zh
                        ? '图片、视频、语音等异步任务按对应接口查看状态。'
                        : 'Track image, video, and audio jobs through their matching APIs.'}
                    </p>
                    <code>Images · Videos · Realtime</code>
                  </article>
                </div>
                <CodeWindow label='first-request.sh' zh={zh}>
                  {curlExample}
                </CodeWindow>
                <div className='docs-notes'>
                  <h3>
                    {zh
                      ? '第一次请求应该验证什么'
                      : 'What to verify on the first request'}
                  </h3>
                  <p>
                    {zh
                      ? '先使用非流式请求和短输入，检查 HTTP 状态、响应中的模型字段、正文内容以及结束原因。确认这些字段后，再开启 stream、增加上下文长度或加入工具调用。调试时一次只改变一个变量，才能把错误和具体改动对应起来。'
                      : 'Start with a non-streaming request and a short prompt. Check the HTTP status, model field, content, and finish reason. Only then add streaming, longer context, or tools. Change one variable at a time while debugging so the error can be tied to a specific change.'}
                  </p>
                </div>
              </section>

              <section className='docs-section' id='doc-clients'>
                <SectionTitle
                  index='04'
                  eyebrow={zh ? '客户端配置' : 'CLIENT SETUP'}
                  title={
                    zh
                      ? '按你使用的工具填写配置'
                      : 'Configure the client you use'
                  }
                  body={
                    zh
                      ? '不同客户端对 Base URL、认证头和协议路径的拼接方式不同。先从下表选择一行，再复制对应配置。所有示例都使用占位模型 ID，实际调用前请从当前 Key 的 /v1/models 结果中替换。'
                      : 'Clients assemble Base URLs, authentication headers, and protocol paths differently. Start with one row below, then copy the matching configuration. Every example uses a placeholder model ID that must be replaced with a value from /v1/models.'
                  }
                />
                <table className='docs-table docs-client-matrix'>
                  <thead>
                    <tr>
                      <th>{zh ? '客户端' : 'Client'}</th>
                      <th>{zh ? '协议' : 'Protocol'}</th>
                      <th>Base URL</th>
                      <th>{zh ? '认证方式' : 'Auth'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>OpenAI SDK</td>
                      <td>Chat Completions / Responses</td>
                      <td>
                        <code>{PICO_ROUTER_V1}</code>
                      </td>
                      <td>Authorization: Bearer</td>
                    </tr>
                    <tr>
                      <td>Anthropic SDK</td>
                      <td>Messages</td>
                      <td>
                        <code>{PICO_ROUTER_ORIGIN}</code>
                      </td>
                      <td>x-api-key</td>
                    </tr>
                    <tr>
                      <td>Codex CLI</td>
                      <td>Responses</td>
                      <td>
                        <code>{PICO_ROUTER_V1}</code>
                      </td>
                      <td>
                        <code>PICO_API_KEY</code>
                      </td>
                    </tr>
                    <tr>
                      <td>Claude Code</td>
                      <td>Messages</td>
                      <td>
                        <code>{PICO_ROUTER_ORIGIN}</code>
                      </td>
                      <td>
                        <code>ANTHROPIC_AUTH_TOKEN</code>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className='docs-client-chapters'>
                  <article>
                    <h3>OpenAI SDK</h3>
                    <p>
                      {zh
                        ? 'OpenAI SDK 直接使用带 /v1 的 Base URL。SDK 会在其后拼接 /chat/completions 或 /responses。Python 与 Node.js 的字段名略有不同，但认证方式相同。第一次验证建议使用 Chat Completions、非流式请求和较小的输出上限。'
                        : 'The OpenAI SDK uses a Base URL that already includes /v1. The SDK appends /chat/completions or /responses. Python and Node.js use slightly different field names, but the authentication method is the same. Start with a small, non-streaming Chat Completions request.'}
                    </p>
                    <CodeWindow label='python · openai' zh={zh}>{`import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["PICO_API_KEY"],
    base_url="${PICO_ROUTER_V1}",
)

reply = client.chat.completions.create(
    model=os.environ["PICO_MODEL"],
    messages=[{"role": "user", "content": "只回复 OK"}],
    max_tokens=16,
)
print(reply.choices[0].message.content)`}</CodeWindow>
                    <CodeWindow
                      label='node · openai'
                      zh={zh}
                    >{`import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.PICO_API_KEY,
  baseURL: "${PICO_ROUTER_V1}",
});

const reply = await client.chat.completions.create({
  model: process.env.PICO_MODEL,
  messages: [{ role: "user", content: "只回复 OK" }],
  max_tokens: 16,
});
console.log(reply.choices[0].message.content);`}</CodeWindow>
                  </article>
                  <article>
                    <h3>Anthropic SDK</h3>
                    <p>
                      {zh
                        ? 'Anthropic SDK 使用 Messages 协议，Base URL 填根地址，不要在这里重复添加 /v1。SDK 会请求 /v1/messages，并使用 Anthropic 的 messages、system 和 max_tokens 字段。响应正文位于 content 数组中，不要按 OpenAI 的 choices 读取。'
                        : 'The Anthropic SDK uses the Messages protocol. Set the Base URL to the API origin and do not add /v1 a second time. The SDK requests /v1/messages and uses messages, system, and max_tokens. Read text from the content array instead of OpenAI choices.'}
                    </p>
                    <CodeWindow label='python · anthropic' zh={zh}>{`import os
from anthropic import Anthropic

client = Anthropic(
    api_key=os.environ["PICO_API_KEY"],
    base_url="${PICO_ROUTER_ORIGIN}",
)

reply = client.messages.create(
    model=os.environ["PICO_MODEL"],
    max_tokens=16,
    messages=[{"role": "user", "content": "只回复 OK"}],
)
print(reply.content[0].text)`}</CodeWindow>
                    <CodeWindow
                      label='node · anthropic'
                      zh={zh}
                    >{`import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.PICO_API_KEY,
  baseURL: "${PICO_ROUTER_ORIGIN}",
});

const reply = await client.messages.create({
  model: process.env.PICO_MODEL,
  max_tokens: 16,
  messages: [{ role: "user", content: "只回复 OK" }],
});
console.log(reply.content[0].text);`}</CodeWindow>
                  </article>
                  <article>
                    <h3>Codex CLI</h3>
                    <p>
                      {zh
                        ? 'Codex CLI 走 Responses API。配置文件只写 Provider 的地址和环境变量名称，Key 本身保存在终端环境或 Secret 中。Base URL 以 /v1 结尾，但不要继续追加 /responses。Codex 启动后如果跳转到官方登录页，优先检查 Provider 名称、wire_api 和环境变量。'
                        : 'Codex CLI uses the Responses API. Put the provider URL and environment variable name in the config, while keeping the key in the shell or a secret manager. The Base URL ends with /v1, but do not append /responses. If Codex opens an official login page, check the provider name, wire_api, and environment variable first.'}
                    </p>
                    <CodeWindow
                      label='~/.codex/config.toml'
                      zh={zh}
                    >{`model = "your-model-id"
model_provider = "pico"

[model_providers.pico]
name = "Pico Router"
base_url = "${PICO_ROUTER_V1}"
env_key = "PICO_API_KEY"
wire_api = "responses"`}</CodeWindow>
                    <p className='docs-caption'>
                      {zh
                        ? '配置完成后，在当前终端设置 PICO_API_KEY，再运行 codex exec "只回复 OK"。检查终端正文、正常结束状态和使用记录。'
                        : 'After saving the provider, set PICO_API_KEY in the same shell and run codex exec "Reply only OK". Check content, a normal completion, and the usage record.'}
                    </p>
                  </article>
                  <article>
                    <h3>Claude Code</h3>
                    <p>
                      {zh
                        ? 'Claude Code 走 Anthropic Messages。它会在 ANTHROPIC_BASE_URL 后面自动拼接 /v1/messages，因此环境变量只填写根地址。Key 可以通过 ANTHROPIC_AUTH_TOKEN 注入。需要清理 Bedrock、Vertex 或其他 Provider 的冲突变量，否则客户端可能绕过这条 Base URL。'
                        : 'Claude Code uses Anthropic Messages. It appends /v1/messages after ANTHROPIC_BASE_URL, so the environment variable should contain only the API origin. Inject the key through ANTHROPIC_AUTH_TOKEN. Clear conflicting Bedrock, Vertex, or other provider variables so the client does not bypass this URL.'}
                    </p>
                    <CodeWindow
                      label='shell · claude'
                      zh={zh}
                    >{`export ANTHROPIC_BASE_URL="${PICO_ROUTER_ORIGIN}"
export ANTHROPIC_AUTH_TOKEN="sk-your-pico-key"
export ANTHROPIC_MODEL="your-model-id"

claude doctor
claude`}</CodeWindow>
                    <p className='docs-caption'>
                      {zh
                        ? '请在设置这些变量的同一个终端启动 Claude Code。新开终端后，需要重新设置临时导出的变量。若调用失败，检查模型是否支持 Messages，以及旧配置是否覆盖了当前地址。'
                        : 'Start Claude Code in the same shell where you set these variables. Export them again in a new shell. If a request fails, check that the model supports Messages and that older settings do not override the URL.'}
                    </p>
                  </article>
                </div>
                <div className='docs-notes'>
                  <h3>
                    {zh
                      ? '四种配置的共同验收标准'
                      : 'A shared acceptance check'}
                  </h3>
                  <p>
                    {zh
                      ? '无论使用哪种客户端，都需要同时满足三点：客户端返回可用正文并正常结束，模型 ID 来自当前 Key 的 /v1/models，控制台使用记录出现同一时间的模型与用量。只看到模型名称、客户端启动或 HTTP 200，都不足以证明配置完成。'
                      : 'Every client should meet the same three checks: it returns usable content and finishes normally, the model ID came from /v1/models for the current key, and the usage log shows the same model and time. A visible model name, a launched client, or HTTP 200 alone is not enough.'}
                  </p>
                </div>
              </section>

              <section className='docs-section' id='doc-production'>
                <SectionTitle
                  index='05'
                  eyebrow={zh ? '上线前检查' : 'BEFORE PRODUCTION'}
                  title={
                    zh
                      ? '上线前检查密钥、模型与重试策略'
                      : 'Check keys, models, and retries before production'
                  }
                  body={
                    zh
                      ? '发布前建议把安全、计费和失败处理写进项目的检查清单。尤其要确认生产环境使用的是独立 Key，模型名称来自真实权限，而不是来自某次演示或截图。'
                      : 'Before release, put security, billing, and failure handling into the project checklist. Confirm that production uses a separate key and that the model name comes from real permissions rather than a demo or screenshot.'
                  }
                />
                <div className='docs-prose'>
                  <p>
                    {zh
                      ? '密钥轮换应该是可执行的流程，而不是发生泄露后的临时动作。为开发、测试和生产分别创建密钥，给每把密钥设置清晰的用途和额度，并在应用侧记录请求 ID。这样出现异常扣费或错误响应时，可以从日志回到具体环境和调用来源。'
                      : 'Key rotation should be a routine process, not an emergency response after a leak. Create separate keys for development, staging, and production, give each a clear purpose and quota, and record request IDs in the app. This lets you trace unexpected charges or responses back to an environment and caller.'}
                  </p>
                </div>
                <div className='docs-checks'>
                  {(zh
                    ? [
                        '开发、测试、生产分别使用独立 Key。',
                        'Key 只存在 Secret 或环境变量中，不进入前端、源码和截图。',
                        '模型 ID 来自目标 Key 的 /v1/models 返回值。',
                        '对 429 和可恢复 5xx 做有限退避，不重试 400、401、403。',
                        '使用记录可以关联模型、时间、分组、用量和请求标识。',
                      ]
                    : [
                        'Use separate keys for development, staging, and production.',
                        'Keep keys in secrets or environment variables, never in clients or screenshots.',
                        'Use the model ID returned by /v1/models for the target key.',
                        'Back off on 429 and recoverable 5xx. Do not blindly retry 400, 401, or 403.',
                        'Usage records should connect model, time, group, usage, and request ID.',
                      ]
                  ).map((item, index) => (
                    <div key={item}>
                      <span>0{index + 1}</span>
                      <p>{item}</p>
                      <b>✓</b>
                    </div>
                  ))}
                </div>
                <div className='docs-notes docs-note-bottom'>
                  <h3>{zh ? '错误码的处理边界' : 'Retry boundaries'}</h3>
                  <p>
                    {zh
                      ? '429 表示需要控制速率或等待额度恢复，部分 5xx 可以有限退避后重试。400 通常是请求格式或参数错误，401 和 403 通常与 Key 或权限有关，这三类错误应先修正原因，而不是不断重复发送。'
                      : 'A 429 usually calls for rate control or waiting for quota. Some 5xx responses can be retried with limited backoff. A 400 is usually a request or parameter issue, while 401 and 403 relate to key or access. Fix the cause before sending these requests again.'}
                  </p>
                </div>
              </section>

              <section className='docs-section docs-help' id='doc-help'>
                <SectionTitle
                  index='06'
                  eyebrow={zh ? '帮助与支持' : 'HELP AND SUPPORT'}
                  title={
                    zh ? '错误码与排障' : 'Error codes and troubleshooting'
                  }
                  body={
                    zh
                      ? '排障时先保留一次完整但脱敏的失败记录，包括时间、状态码、请求路径、模型 ID 和响应摘要。不要一上来同时更换模型、协议和客户端，这会让问题失去可比性。'
                      : 'When debugging, keep one complete but redacted failure record with time, status, path, model ID, and response summary. Do not change the model, protocol, and client at the same time or the comparison will be lost.'
                  }
                />
                <div className='docs-prose'>
                  <p>
                    {zh
                      ? '可以把故障定位成一条链路：网络是否到达 API 地址，地址是否包含正确版本路径，Key 是否通过认证，Key 是否拥有目标模型权限，请求字段是否符合协议，最后再检查上游状态和用量记录。每一层都先用最小请求验证，通常比直接修改业务代码更快。'
                      : 'Think of a failure as a chain: did the network reach the API, is the version path correct, did the key authenticate, does it have access to the model, does the request match the protocol, and finally what do upstream status and usage records show. Verify each layer with a small request before changing application code.'}
                  </p>
                </div>
                <div className='docs-help-grid'>
                  <article>
                    <span>01</span>
                    <h3>{zh ? '请求没有到达' : 'The request never arrived'}</h3>
                    <p>
                      {zh
                        ? '检查 Base URL、网络代理和是否重复拼接 /v1。'
                        : 'Check the Base URL, proxy, and duplicated /v1 paths.'}
                    </p>
                  </article>
                  <article>
                    <span>02</span>
                    <h3>{zh ? '模型不可用' : 'The model is unavailable'}</h3>
                    <p>
                      {zh
                        ? '重新读取 /v1/models，确认当前 Key 的权限与模型 ID。'
                        : 'Read /v1/models again and verify the key and model ID.'}
                    </p>
                  </article>
                  <article>
                    <span>03</span>
                    <h3>{zh ? '结果与扣费不符' : 'Usage looks wrong'}</h3>
                    <p>
                      {zh
                        ? '对照模型单价、分组倍率和使用记录，保留请求时间。'
                        : 'Compare model price, group multiplier, and usage log with the request time.'}
                    </p>
                  </article>
                </div>
                <div className='docs-detail-list'>
                  <div>
                    <b>401 / 403</b>
                    <p>
                      {zh
                        ? '先重新确认 Key 是否完整、是否过期，以及目标模型是否被当前 Key 允许。'
                        : 'Check that the key is complete and active, then confirm that the target model is allowed.'}
                    </p>
                  </div>
                  <div>
                    <b>404 / 400</b>
                    <p>
                      {zh
                        ? '检查路径、协议和字段名称。尤其注意 /v1 是否被重复拼接，以及模型 ID 是否存在。'
                        : 'Check the path, protocol, and field names. Pay special attention to duplicated /v1 and the model ID.'}
                    </p>
                  </div>
                  <div>
                    <b>429 / 5xx</b>
                    <p>
                      {zh
                        ? '记录请求时间并降低并发。确认等待后重试不会造成重复写入或重复扣费。'
                        : 'Record the request time and reduce concurrency. Make sure a retry cannot duplicate a write or charge.'}
                    </p>
                  </div>
                </div>
                <div className='docs-error-table' id='api-errors'>
                  <h3>{zh ? '错误码表' : 'Error code reference'}</h3>
                  <p>
                    {zh
                      ? '状态码只能说明错误类别，最终原因仍要结合响应正文和 request ID 判断。下面的重试建议默认请求具备幂等性。涉及写入、扣费或工具调用时，必须先由业务侧确认是否可以重复提交。'
                      : 'A status code identifies the category, while the response body and request ID identify the cause. Retry guidance below assumes the request is idempotent. For writes, charges, or tools, confirm at the application layer before submitting again.'}
                  </p>
                  <table className='docs-table'>
                    <thead>
                      <tr>
                        <th>{zh ? '状态码' : 'Status'}</th>
                        <th>{zh ? '常见原因' : 'Common cause'}</th>
                        <th>{zh ? '是否重试' : 'Retry'}</th>
                        <th>{zh ? '第一步' : 'First action'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <code>400</code>
                        </td>
                        <td>
                          {zh
                            ? '参数、JSON、协议或模型能力不匹配'
                            : 'Invalid parameter, JSON, protocol, or capability'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '退回最小请求，逐项恢复字段'
                            : 'Return to the minimal request'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>401</code>
                        </td>
                        <td>
                          {zh
                            ? 'Key 无效或认证头格式错误'
                            : 'Invalid key or auth header'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '核对环境变量和客户端使用的认证头'
                            : 'Check the key environment variable and the client’s auth header'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>403</code>
                        </td>
                        <td>
                          {zh
                            ? '分组、Key 或模型权限不足'
                            : 'Group, key, or model access denied'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '查询 /v1/models 和 Key 限制'
                            : 'Check /v1/models and key limits'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>404</code>
                        </td>
                        <td>
                          {zh
                            ? '路径、版本或模型路由错误'
                            : 'Wrong path, version, or model route'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '核对完整 URL，避免重复 /v1'
                            : 'Check the full URL and /v1'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>408</code>
                        </td>
                        <td>
                          {zh
                            ? '客户端或上游请求超时'
                            : 'Client or upstream timeout'}
                        </td>
                        <td>{zh ? '有条件' : 'Conditional'}</td>
                        <td>
                          {zh
                            ? '缩小请求并有限退避'
                            : 'Reduce request and back off'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>413</code>
                        </td>
                        <td>
                          {zh
                            ? '请求体或上传内容过大'
                            : 'Request or upload too large'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh
                            ? '缩短上下文或拆分文件'
                            : 'Shorten context or split files'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>422</code>
                        </td>
                        <td>
                          {zh
                            ? '结构可解析但语义无效'
                            : 'Valid JSON but invalid semantics'}
                        </td>
                        <td>{zh ? '否' : 'No'}</td>
                        <td>
                          {zh ? '按错误字段修改请求' : 'Fix the named field'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>429</code>
                        </td>
                        <td>
                          {zh
                            ? '并发、频率、额度或上游限流'
                            : 'Rate, quota, or upstream limit'}
                        </td>
                        <td>{zh ? '是' : 'Yes'}</td>
                        <td>
                          {zh
                            ? '降低并发，遵守 Retry-After'
                            : 'Lower concurrency and honor Retry-After'}
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <code>5xx</code>
                        </td>
                        <td>
                          {zh
                            ? '网关或上游临时异常'
                            : 'Temporary gateway or upstream failure'}
                        </td>
                        <td>{zh ? '有限' : 'Limited'}</td>
                        <td>
                          {zh
                            ? '保留 request ID 后退避重试'
                            : 'Save request ID and back off'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className='docs-help-foot'>
                  <p>
                    {zh
                      ? '仍然无法定位？准备好脱敏后的状态码、模型 ID、请求时间和响应摘要。不要发送完整 API Key 或私有请求正文。'
                      : 'Still stuck? Bring a redacted status code, model ID, request time, and response summary. Never share a full API key or private request body.'}
                  </p>
                  <Link to={isAuthenticated ? '/dashboard' : '/sign-in'}>
                    {zh ? '进入控制台查看记录' : 'Open the console logs'}{' '}
                    <span>↗</span>
                  </Link>
                </div>
              </section>
            </div>
            <aside className='docs-onpage'>
              <div className='docs-onpage-title'>
                {zh ? '本页目录' : 'ON THIS PAGE'}
              </div>
              <a href='#doc-start'>{zh ? '开始连接' : 'Start here'}</a>
              <a href='#doc-connect'>{zh ? '地址与认证' : 'Access and auth'}</a>
              <a href='#api-map'>{zh ? '接口地图' : 'Endpoint map'}</a>
              <a href='#api-models'>
                {zh ? '模型列表接口' : 'Models endpoint'}
              </a>
              <a href='#api-chat'>{zh ? '对话接口说明' : 'Chat endpoint'}</a>
              <a href='#api-errors'>{zh ? '错误码表' : 'Error codes'}</a>
              <a href='#doc-clients'>{zh ? '客户端配置' : 'Client setup'}</a>
              <a href='#doc-protocols'>{zh ? '协议选择' : 'Protocols'}</a>
              <a href='#doc-production'>{zh ? '上线检查' : 'Production'}</a>
              <a href='#doc-help'>{zh ? '排障与帮助' : 'Help'}</a>
            </aside>
          </div>
        </main>
      </PageTransition>
      <PublicFusionFooter />
    </PublicLayout>
  )
}
