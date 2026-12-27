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
// Each card has a short introduction, a practical checklist and one next step.
export const cases = [
  {
    section: 'setup',
    zh: {
      tag: '编程助手',
      title: '在编辑器里换模型',
      badge: '保留插件和快捷键。',
      body: '假设你想让一个模型补全代码，另一个模型帮忙审查改动。只要插件支持自定义 OpenAI 兼容地址，就可以先配置一条连接，再切换模型。',
      highlights: [
        '在模型广场核对目标模型是否支持插件需要的接口。',
        '在插件里填写网关地址和项目密钥，粘贴完整的模型 ID。',
        '先请模型解释一段短函数，再试插件的编辑和工具调用功能。',
      ],
      link: '看连接示例',
    },
    en: {
      tag: 'Coding',
      title: 'Switch models in your editor',
      badge: 'Keep your extensions and shortcuts.',
      body: 'You might prefer one model for completions and another for reviews. An extension that accepts an OpenAI-compatible base URL can use the same gateway for both.',
      highlights: [
        'Check which endpoints the extension needs and match them to the model listing.',
        'Set the gateway URL, project key and exact model ID in the extension.',
        'Start with a short function. Test editing and tool calls separately.',
      ],
      link: 'See connection examples',
    },
  },
  {
    section: 'setup',
    zh: {
      tag: '模型评测',
      title: '让两个模型答同一道题',
      badge: '复用一份测试输入，比较结果和用量。',
      body: '挑一个反复出错的真实任务，例如从订单备注里提取交付时间。先写下什么样的答案算合格，再比较模型。',
      highlights: [
        '准备几条已脱敏的样本，加入日期缺失和含糊表达。',
        '固定提示词和共同支持的参数，每轮只替换模型 ID。',
        '把字段准确率、人工修正次数和调用费用放在一起比较。',
      ],
      link: '复制测试请求',
    },
    en: {
      tag: 'Evaluation',
      title: 'Compare two answers',
      badge: 'Send one test case to two models and compare cost and quality.',
      body: 'Pick a task that often goes wrong, like extracting delivery dates from order notes. Write down what counts as a correct answer before running the test.',
      highlights: [
        'Include anonymized samples with missing and ambiguous dates.',
        'Keep the prompt and shared parameters fixed. Change only the model ID.',
        'Compare accuracy, manual corrections and cost side by side.',
      ],
      link: 'Copy a test request',
    },
  },
  {
    section: 'calculator',
    zh: {
      tag: '文档处理',
      title: '估算长文摘要的费用',
      badge: '先跑几份样本，再决定一批文件怎么处理。',
      body: '一份两页的周报和一份附有表格的年报，处理成本可能差得很远。先分开取样，能让整批文件的估算更可靠。',
      highlights: [
        '按篇幅和内容类型分组，每组各选几份样本。',
        '按组统计每次请求的平均输入和输出 token 数。',
        '填入对应的模型单价和文件数，分别试算后再加总。',
      ],
      link: '估算一批文件的费用',
    },
    en: {
      tag: 'Documents',
      title: 'Budget a batch of reports',
      badge: 'Run a few samples before processing the whole archive.',
      body: 'Short updates and annual reports can have very different costs. Sample them separately to get a more useful estimate.',
      highlights: [
        'Group files by size and content, then sample each group.',
        'Read the average input and output token counts from your logs.',
        'Estimate each group at the relevant rates and add the results.',
      ],
      link: 'Estimate a batch',
    },
  },
  {
    section: 'setup',
    zh: {
      tag: '自动化',
      title: '把重复工作交给脚本',
      badge: '从一条命令开始，逐步接入定时任务。',
      body: '每周的工单归类可以先在终端里试跑。等标签输出稳定后，再由自己的任务调度器定时执行。',
      highlights: [
        '为脚本单独建一把有额度上限的密钥。',
        '在应用里校验模型返回的标签，把未识别项留给人工复核。',
        '按工单 ID 保存处理结果，避免重跑时重复写入。',
      ],
      link: '查看脚本示例',
    },
    en: {
      tag: 'Automation',
      title: 'Script a recurring task',
      badge: 'Test a single command before putting it on a schedule.',
      body: 'Try classifying a few support tickets in the terminal. Once the labels are consistent, run your script with your own scheduler.',
      highlights: [
        'Give the job its own key with a quota.',
        'Validate labels in the application and flag unknown values for review.',
        'Save results by ticket ID so reruns do not create duplicates.',
      ],
      link: 'See sample code',
    },
  },
  {
    section: 'access',
    zh: {
      tag: '环境隔离',
      title: '测试和生产各用一把密钥',
      badge: '联调有自己的额度，线上调用也更好查。',
      body: '测试脚本反复运行时，很容易吃掉额外预算。给不同环境分配独立密钥，可以分开限制权限和追踪用量。',
      highlights: [
        '用服务名和环境给密钥命名，例如 search-dev 和 search-prod。',
        '给开发密钥较低的额度，生产密钥只开放需要的模型。',
        '上线后按密钥筛选调用记录，检查请求是否进入预期环境。',
      ],
      link: '看密钥配置',
    },
    en: {
      tag: 'Environments',
      title: 'Separate dev and production',
      badge: 'Give tests a limit and keep production calls easy to trace.',
      body: 'Repeated test runs can eat into a shared budget. Separate keys let you scope access and trace each environment independently.',
      highlights: [
        'Name keys by service and environment, such as search-dev and search-prod.',
        'Cap development usage and allow only the models production needs.',
        'Filter logs by key after release to verify where the calls came from.',
      ],
      link: 'Review key settings',
    },
  },
  {
    section: 'security',
    zh: {
      tag: '短期协作',
      title: '为演示创建临时密钥',
      badge: '把可用模型、额度和到期日一起设好。',
      body: '演示项目只需要短期访问。给它独立的密钥，活动结束后就能单独停用，无需改动其他服务的配置。',
      highlights: [
        '限定演示要用的模型，并预留少量调试额度。',
        '将失效时间设在演示结束后。若出口固定，还可限制来源 IP。',
        '活动结束后确认密钥状态，核对本次演示的用量。',
      ],
      link: '查看密钥示例',
    },
    en: {
      tag: 'Collaboration',
      title: 'Set up a demo key',
      badge: 'Choose a model, quota and expiry for a short-lived project.',
      body: 'Use a separate key for a demo so you can disable it independently when the event ends.',
      highlights: [
        'Allow just the demo models and budget for a test run.',
        'Set expiry after the event. Restrict source IPs if the network is predictable.',
        'Verify that access ended and review the final usage.',
      ],
      link: 'Explore temporary access',
    },
  },
  {
    section: 'usage',
    zh: {
      tag: '用量分析',
      title: '找到费用上涨的原因',
      badge: '先看调用次数，再看每次用了多少。',
      body: '费用上升时，先找出变化最大的项目。相同的调用次数，也可能因为多带了历史消息而产生更多输入 token。',
      highlights: [
        '选取两个长度相同的时间段，按密钥和模型查看记录。',
        '比较请求量和每次调用的输入、输出 token 数。',
        '核对模型和分组是否变更，再试算单次成本的差异。',
      ],
      link: '看用量趋势',
    },
    en: {
      tag: 'Usage',
      title: 'Trace a rise in spend',
      badge: 'Separate request volume from prompt and response length.',
      body: 'Even at the same request count, a longer message history can increase the input bill. Find which project changed first.',
      highlights: [
        'Compare two equal periods and filter by key and model.',
        'Check request counts and average input and output tokens.',
        'Review group and model changes, then estimate the per-call difference.',
      ],
      link: 'See usage trends',
    },
  },
  {
    section: 'faq',
    zh: {
      tag: '故障排查',
      title: '查清一次请求为何失败',
      badge: '从最短的测试请求开始，逐项加回参数。',
      body: '如果编辑器里只显示一条笼统的错误提示，可以先在终端用同一个模型发一条短消息，缩小问题范围。',
      highlights: [
        '记录时间、状态码和请求 ID，分享日志前移除密钥和敏感内容。',
        '核对地址、模型 ID、密钥状态及可用分组。',
        '基础请求成功后，依次恢复流式输出、工具和其他参数。',
      ],
      link: '查阅排错指南',
    },
    en: {
      tag: 'Diagnostics',
      title: 'Isolate a failed request',
      badge: 'Start small and add parameters back one at a time.',
      body: 'If an editor shows only a generic error message, try a short prompt in the terminal with the same model.',
      highlights: [
        'Record the time, status and request ID. Redact secrets and sensitive content before sharing logs.',
        'Check the endpoint, exact model ID, key status and group access.',
        'Once the basic request works, add streaming, tools and other options back individually.',
      ],
      link: 'Troubleshoot a request',
    },
  },
] as const

export const surfaces = [
  'rust',
  'jade',
  'violet',
  'gold',
  'cobalt',
  'rose',
  'lake',
  'iris',
] as const
