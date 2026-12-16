import { execFile } from 'node:child_process'
import { watch } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer, type ServerResponse } from 'node:http'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { resolveSkin } from '../skin-target.ts'

/** 仅在本机提供当前对照页，自动刷新脚本不会写入交付的 HTML。 */
export async function watchPreview(args: string[]) {
  const { directory } = await resolveSkin(args)
  const script = fileURLToPath(new URL(`../build-skin-preview${extname(import.meta.filename)}`, import.meta.url))
  const clients = new Set<ServerResponse>()
  let html = ''
  async function rebuild() {
    // 每次在新进程中装载作者代码，连同它引用的 JSON 和子模块一起更新。
    const { stdout } = await promisify(execFile)(process.execPath, [script, ...args])
    const { root, manifest } = await resolveSkin(args)
    const page = new URL(`dist/preview/${manifest.previewDirectory ?? manifest.id}/index.html`, root)
    const content = await readFile(page, 'utf8')
    html = content
      .replace("default-src 'none';", "default-src 'none'; connect-src 'self';")
      .replace('</head>', `<script>new EventSource('/changes').onmessage=()=>location.reload()</script></head>`)
    process.stdout.write(stdout)
    for (const client of clients) client.write('data: reload\n\n')
  }
  await rebuild()
  const server = createServer((request, response) => {
    if (request.headers.host !== `127.0.0.1:${request.socket.localPort}`) return response.writeHead(403).end()
    if (request.url === '/') return response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(html)
    if (request.url !== '/changes') return response.writeHead(404).end()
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
