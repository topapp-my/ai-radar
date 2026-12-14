// Builds the public site into _site/. Each section in each language is opened once in headless Chrome
// with ?prerender=1 and saved with its content already in the HTML, so search engines and AI crawlers
// that do not run JavaScript can read it. Visitors get the same page and the app takes over as before.
// Usage: SITE_URL=https://example.com/ node build.mjs   (CHROME_PATH overrides the browser)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import {execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(root, '_site')
const site = (process.env.SITE_URL || 'http://127.0.0.1:8090/').replace(/\/?$/, '/')
const langs = [['', 'en'], ['zh/', 'zh-Hans'], ['ms/', 'ms']]
const sections = [['', 'home', 'class="feature"'], ['models/', 'models', 'class="card"'], ['news/', 'news', 'class="story"'], ['class/', 'class', 'class="teacher']]
const copied = ['manifest.webmanifest', 'sw.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'updates.json']
const types = {'.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json'}
const chrome = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(p => fs.existsSync(p))
if (!chrome) throw Error('Chrome not found. Set CHROME_PATH.')

// Serves the repository; any path that is not a file gets index.html, as the deployed pages do.
const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html')
  res.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream'})
  fs.createReadStream(file).pipe(res)
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const local = `http://127.0.0.1:${server.address().port}/`

function render(url) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'radar-chrome-'))
  return new Promise((resolve, reject) => execFile(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + profile, '--virtual-time-budget=20000', '--dump-dom', url
  ], {maxBuffer: 64 << 20, timeout: 120000}, (err, stdout) => {
    fs.rmSync(profile, {recursive: true, force: true, maxRetries: 5})
    err ? reject(err) : resolve(stdout)
  }))
}

try {
  fs.rmSync(out, {recursive: true, force: true})
  for (const [dir, , ] of langs) for (const [sub, page, marker] of sections) {
    const rel = dir + sub
    let html = await render(local + rel + '?prerender=1&site=' + encodeURIComponent(site))
    if (!html.includes(`data-prerendered="${page}"`) || !html.includes(marker)) throw Error(`Prerender incomplete: /${rel}`)
    if (html.includes(local)) throw Error(`Local address leaked into /${rel}`)
    // Rendered lists repeat the same embedded logo many times. Keep the first copy and give later ones a
    // 1-pixel placeholder: the app redraws these lists as soon as it runs. The script itself is left untouched.
    const script = html.lastIndexOf('<script', html.indexOf('function normalize('))
    const seen = new Set()
    html = html.slice(0, script).replace(/src="(data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+)"/g, (m, uri) =>
      seen.has(uri) ? 'src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="' : (seen.add(uri), m)) + html.slice(script)
    const depth = rel.split('/').filter(Boolean).length
    if (depth) html = html.replace(/(href|src)="\.\//g, `$1="${'../'.repeat(depth)}`)
    if (!/^<!doctype/i.test(html)) html = '<!doctype html>' + html
    fs.mkdirSync(path.join(out, rel), {recursive: true})
    fs.writeFileSync(path.join(out, rel, 'index.html'), html)
    console.log(`/${rel || ''} ${Math.round(html.length / 1024)} KB`)
  }
} finally { server.close() }

for (const f of copied) fs.copyFileSync(path.join(root, f), path.join(out, f))

const today = new Date().toISOString().slice(0, 10)
const urls = sections.flatMap(([sub]) => langs.map(([dir]) => {
  const alt = [...langs.map(([d, code]) => [code, d]), ['x-default', '']]
    .map(([code, d]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${site}${d}${sub}"/>`).join('')
  return `<url><loc>${site}${dir}${sub}</loc><lastmod>${today}</lastmod>${alt}</url>`
}))
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
// Crawlers read robots.txt only at a domain's root, so this file takes effect once the site has its own domain.
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`)
console.log(`Built ${urls.length} pages for ${site}`)
