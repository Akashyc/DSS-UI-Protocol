import { execFile } from 'node:child_process'
import { watch } from 'node:fs'
import { createServer, type ServerResponse } from 'node:http'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { generatedFiles } from '../baseline/publish.ts'
import { resolveSkin } from '../skin-target.ts'

/** 仅在本机提供当前对照页，自动刷新脚本不会写入交付的 HTML。 */
export async function watchPreview(args: string[]) {
  const { directory } = await resolveSkin({ args })
  const script = fileURLToPath(new URL(`../build-skin-preview${extname(import.meta.filename)}`, import.meta.url))
  const clients = new Set<ServerResponse>()
  const types = new Map([
    ['.html', 'text/html; charset=utf-8'],
    ['.js', 'text/javascript'],
    ['.woff2', 'font/woff2'],
    ['.json', 'application/json']
  ])
  let files = new Map<string, Buffer>()
  async function rebuild() {
    // 每次在新进程中装载作者代码，连同它引用的 JSON 和子模块一起更新。
    const { stdout } = await promisify(execFile)(process.execPath, [script, ...args])
    const { root, manifest } = await resolveSkin({ args })
    const output = new URL(`dist/preview/${manifest.previewDirectory ?? manifest.id}/`, root)
    files = generatedFiles(output)
    process.stdout.write(stdout)
    for (const client of clients) client.write('data: reload\n\n')
  }
  await rebuild()
  const server = createServer((request, response) => {
    if (request.headers.host !== `127.0.0.1:${request.socket.localPort}`) return response.writeHead(403).end()
    if (request.url !== '/changes') {
      const path = request.url === '/' ? 'index.html' : (request.url?.slice(1).split('?')[0] ?? '')
      const file = files.get(path)
      const type = types.get(extname(path))
      if (!file || !type) return response.writeHead(404).end()
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
      if (!path.endsWith('.html')) return response.end(file)
      return response.end(
        file
          .toString('utf8')
          .replace("default-src 'none';", "default-src 'none'; connect-src 'self';")
          .replace('</head>', `<script>new EventSource('/changes').onmessage=()=>location.reload()</script></head>`)
      )
    }
    response.writeHead(200, { 'Content-Type': 'text/event-stream' })
    response.flushHeaders()
    clients.add(response)
    response.on('close', () => clients.delete(response))
  })
  server.listen(0, '127.0.0.1', () => {
    const address = server.address()
    if (address && typeof address === 'object') console.log(`实时预览 http://127.0.0.1:${address.port}/`)
  })
  let timer: NodeJS.Timeout
  let queue = Promise.resolve()
  watch(directory, { recursive: true }, (_, file) => {
    if (!file || /^(?:dist|node_modules|\.git)(?:[/\\]|$)/u.test(file)) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      queue = queue.then(rebuild).catch((error) => console.error(error.message))
    }, 120)
  })
}
