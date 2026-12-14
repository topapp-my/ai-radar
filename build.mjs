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
const exports = {}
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
  // The page exports every version of the three home families, already translated; see exportModels in index.html.
  for (const [dir] of langs) {
    const html = await render(local + dir + '?prerender=1&export=models&site=' + encodeURIComponent(site))
    const json = html.match(/<script type="application\/json" id="export">([\s\S]*?)<\/script>/)
    if (!html.includes('data-prerendered="export"') || !json) throw Error(`Model export incomplete: /${dir}`)
    exports[dir] = JSON.parse(json[1])
  }
} finally { server.close() }

// Model pages are small static pages rather than copies of the app: about 100 versions in three languages
// would otherwise add hundreds of megabytes. They share the site's styles and link back to the app.
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const css = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/url\(("data:[^"]*"|'data:[^']*'|data:[^)'"]*)\)/g, 'none') +
  // Same glass panel as the app's detail window (#pop).
  '.modelpage{width:min(760px,100%);margin:26px auto 40px;padding:24px;box-sizing:border-box;border-radius:20px;color:#fff;background:rgba(18,39,51,.91);border:var(--edge);backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);box-shadow:0 28px 90px #08131c63}' +
  '.modelpage .notice{display:block;background:rgba(255,255,255,.043);border:var(--edge)}.modelpage .notice:hover{background:rgba(255,255,255,.13)}.modelpage .notice small{opacity:.75}.modelpage a.pagelink{color:#bfe9ff;margin-top:18px}' +
  '.modelpage h1{font-size:clamp(26px,4vw,34px);letter-spacing:-.5px;margin:6px 0 16px}.modelpage h2{font-size:18px;margin:26px 0 10px}' +
  '.crumb{margin:0;font-size:13px}.crumb a{color:inherit}.modelpage .notice{border-radius:15px;padding:12px 16px;margin:0 0 10px;line-height:1.7;color:inherit;text-decoration:none;box-sizing:border-box}' +
  '.modelpage .notice[aria-current]{outline:2px solid var(--accent)}.modelpage footer{margin-top:22px;font-size:13px;opacity:.75}'
const mark = source.match(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 240 180"[\s\S]*?<\/svg>/)[0]
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const modelUrls = []
for (const [dir, code] of langs) {
  const d = exports[dir], L = d.labels, up = '../'.repeat(dir ? 3 : 2)
  for (const fam of d.families) for (const m of fam.models) {
    if (!m.slug || fs.existsSync(path.join(out, `${dir}models/${m.slug}`))) throw Error(`Missing or duplicate model slug: ${m.name}`)
    const rel = `${dir}models/${m.slug}/`, kind = m.i ? L.released : L.listed
    const href = (dd, slug = m.slug) => `${up}${dd}models/${slug}/`
    const options = langs.map(([dd], n) => `<option value="${href(dd)}"${dd === dir ? ' selected' : ''}>${['简体中文', 'English', 'Bahasa Melayu'][[1, 0, 2][n]]}</option>`)
    const order = [1, 0, 2].map(n => options[n]).join('')
    const description = `${m.name} (${fam.name}) · ${m.date} ${kind}. ${L.strong}: ${m.strong}. ${m.use}`.slice(0, 300)
    const page = `<!doctype html><html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
      `<title>${esc(m.name)}: ${esc(L.about)} · AI Radar</title><meta name="description" content="${esc(description)}">` +
      `<link rel="canonical" href="${site}${rel}">` +
      [...langs.map(([dd, c]) => [c, dd]), ['x-default', '']].map(([c, dd]) => `<link rel="alternate" hreflang="${c}" href="${site}${dd}models/${m.slug}/">`).join('') +
      `<link rel="icon" href="${up}icon-192.png"><link rel="apple-touch-icon" href="${up}icon-180.png"><meta name="theme-color" content="#102637"><style>${css}</style></head><body>` +
      `<header><nav><a class="brand line" href="${up}${dir}">${mark}AI Radar <small class=wide>${esc(L.tagline)}</small></a><div class=line>` +
      `<select id=language aria-label="Language" onchange="try{localStorage.setItem('radarLang',['0','1','2'][this.selectedIndex])}catch(e){}location.href=this.value">${order}</select>` +
      `<a id=newsbtn class=navlink href="${up}${dir}news/">${esc(L.news)}</a><a id=navbtn class="navlink sel" href="${up}${dir}models/">${esc(L.models)}</a>` +
      `<a id=classbtn class=navlink href="${up}${dir}class/"><span class="jewels" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></span>AI Class<span class="tipstar" aria-hidden="true">✦</span></a></div></nav></header>` +
      `<main><article class=modelpage style="--accent:${fam.accent};--wash:${fam.wash}"><p class=crumb><a href="${up}${dir}models/">${esc(L.models)}</a> › ${esc(fam.name)}</p><h1>${esc(m.name)}</h1>` +
      `<div class=idcard>${fam.water}<strong>${fam.logo}${esc(fam.name)}</strong><code>${esc(m.id)}</code><div class=line><span>${esc(m.date)} ${esc(kind)}</span>` +
      m.tags.map(t => `<span>${esc(t)}</span>`).join('') + (m.context ? `<span>${esc(m.context)} ${esc(L.context)}</span>` : '') + `</div></div>` +
      [[L.strong, m.strong], [L.use, m.use]].map(([b, p]) => `<div class=featurebox><div><b>${esc(b)}</b><p>${esc(p)}</p></div></div>`).join('') +
      (m.auto ? `<small class=autonote>${esc(L.auto)}</small>` : '') +
      (m.info ? `<details class=notes><summary>${esc(L.original)}</summary><p>${esc(m.info)}</p></details>` : '') +
      `<h2>${esc(L.sources)}</h2><div class=sources>` + m.sources.map(v => `<a target=_blank rel=noopener href="${esc(v.url)}">${v.i ? 'Models.dev' : 'OpenRouter'} ↗<small>${esc(v.date)} ${esc(v.i ? L.releaseDate : L.listing)}</small></a>`).join('') + `</div>` +
      `<h2>${esc(fam.name)} · ${esc(L.history)}</h2><div class=history>` +
      fam.models.map(v => `<a class=notice href="${href(dir, v.slug)}"${v.slug === m.slug ? ' aria-current="page"' : ''}><small>${esc(v.date)} ${esc(v.i ? L.released : L.listed)}</small><br><b>${esc(v.name)}</b></a>`).join('') + `</div>` +
      `<a class=pagelink href="${up}${dir}models/">${esc(L.open)}</a><footer>${esc(L.note)}</footer></article></main></body></html>`
    fs.mkdirSync(path.join(out, rel), {recursive: true})
    fs.writeFileSync(path.join(out, rel, 'index.html'), page)
    if (!dir) modelUrls.push(m.slug)
  }
}
console.log(`${modelUrls.length} model pages per language`)

for (const f of copied) fs.copyFileSync(path.join(root, f), path.join(out, f))

const today = new Date().toISOString().slice(0, 10)
const urls = sections.flatMap(([sub]) => langs.map(([dir]) => {
  const alt = [...langs.map(([d, code]) => [code, d]), ['x-default', '']]
    .map(([code, d]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${site}${d}${sub}"/>`).join('')
  return `<url><loc>${site}${dir}${sub}</loc><lastmod>${today}</lastmod>${alt}</url>`
})).concat(modelUrls.flatMap(slug => langs.map(([dir]) => {
  const alt = [...langs.map(([d, code]) => [code, d]), ['x-default', '']]
    .map(([code, d]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${site}${d}models/${slug}/"/>`).join('')
  return `<url><loc>${site}${dir}models/${slug}/</loc><lastmod>${today}</lastmod>${alt}</url>`
})))
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
// Crawlers read robots.txt only at a domain's root, so this file takes effect once the site has its own domain.
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`)
console.log(`Built ${urls.length} pages for ${site}`)
