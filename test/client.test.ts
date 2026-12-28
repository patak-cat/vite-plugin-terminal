import { createServer } from 'vite'
import { expect, it, vi } from 'vitest'
import pluginTerminal from '../src'

it('preserves query delimiters in terminal messages and tables', async () => {
  const server = await createServer({
    configFile: false,
    plugins: [pluginTerminal()],
    server: { middlewareMode: true, ws: false, watch: null },
  })
  const messages: string[] = []
  vi.stubGlobal('fetch', (url: string) => {
    messages.push(new URL(url, 'http://localhost').searchParams.get('m')!)
  })
  try {
    const { terminal } = await server.ssrLoadModule('virtual:terminal')
    const message = 'a & b, issue #42, 1+1=2'
    const rows = [{ url: 'https://example.com?a=1&b=2#part' }]
    terminal.log(message)
    terminal.table(rows)
    expect(messages[0]).toBe(message)
    expect(JSON.parse(messages[1])).toEqual(rows)
  }
  finally {
    vi.unstubAllGlobals()
    await server.close()
  }
})
