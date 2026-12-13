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
import { describe, expect, it } from 'vitest'

import { registerFormSchema } from '../constants'

const values = {
  username: '山海_47',
  email: ' Example@Example.com ',
  verification_code: '001239',
  password: 'sample-password-19',
  confirmPassword: 'sample-password-19',
}

describe('verified email registration', () => {
  it('keeps leading zeroes and normalizes the email and username', () => {
    const parsed = registerFormSchema.parse({
      ...values,
      username: '  山海_47 ',
    })
    expect(parsed).toEqual({ ...values, email: 'example@example.com' })
  })
  it.each(['', '   ', 'an@address.test', 'a b', 'x'.repeat(21), '<tag>'])(
    'rejects a malformed username %s',
    (username) => {
      expect(
        registerFormSchema.safeParse({ ...values, username }).success
      ).toBe(false)
    }
  )
  it.each(['', '123', 'abcdef', '12345!', '0012392'])(
    'rejects invalid code %s',
    (verification_code) => {
      expect(
        registerFormSchema.safeParse({ ...values, verification_code }).success
      ).toBe(false)
    }
  )
  it('rejects missing and malformed addresses', () => {
    for (const email of [undefined, '', 'no-at-sign']) {
      expect(registerFormSchema.safeParse({ ...values, email }).success).toBe(
        false
      )
    }
  })
})
