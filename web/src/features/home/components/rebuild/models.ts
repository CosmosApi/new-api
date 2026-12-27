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
// Illustrative CNY per million tokens. No provider or account is queried.
export const models = [
  {
    brand: 'OpenAI',
    icon: 'openai',
    name: 'GPT-4.1',
    category: 1,
    price: [10, 30, 2.5],
    color: '#282723',
  },
  {
    brand: 'Claude',
    icon: 'claude',
    name: 'Claude Sonnet 4.6',
    category: 2,
    price: [18, 90, 1.8],
    color: '#c96442',
  },
  {
    brand: 'Gemini',
    icon: 'googlegemini',
    name: 'Gemini 2.5 Flash',
    category: 3,
    price: [2, 15, 0.5],
    color: '#4674b7',
  },
  {
    brand: 'DeepSeek',
    icon: 'deepseek',
    name: 'DeepSeek V4 Pro',
    category: 2,
    price: [6, 18, 1],
    color: '#3a62ac',
  },
  {
    brand: 'Qwen',
    icon: 'qwen',
    name: 'Qwen Plus',
    category: 1,
    price: [1, 3, 0.3],
    color: '#725b9c',
  },
  {
    brand: 'Moonshot AI',
    icon: 'moonshotai',
    name: 'Kimi K2.5',
    category: 3,
    price: [4, 20, 0.8],
    color: '#303330',
  },
]
