import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'

test('the browser shell exposes one mount and a local entry point', () => {
  const html = readFileSync('index.html', 'utf8')
  expect(html.match(/id="root"/g)).toHaveLength(1)
  expect(html).toContain('src="/src/main.tsx"')
})
