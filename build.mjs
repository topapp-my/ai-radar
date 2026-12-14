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
const copied = ['og.jpg', 'manifest.webmanifest', 'sw.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'updates.json']
// About page text. Keep it to facts recorded in the project docs (README, ARCHITECTURE, PROJECT_MEMORY).
const about = {
  en: {
    title: 'About AI Radar · data sources and dates', link: 'About AI Radar', back: 'Back to AI Radar →', h1: 'About AI Radar',
    description: 'AI Radar tracks ChatGPT, Claude and DeepSeek versions and other AI models from the public OpenRouter and Models.dev catalogs, with official AI news from OpenAI and Google, in English, Chinese and Malay.',
    intro: 'AI Radar helps you choose an AI model for a job, see what changed in each version and catch up on updates you missed. It is available in English, Simplified Chinese and Malay.',
    sections: [
      ['Where the data comes from', ['Model listings come from the public catalogs of OpenRouter and Models.dev, for selected providers.', 'News comes from the official RSS feeds of OpenAI and Google’s AI blog. Each story links to the original article.', 'A snapshot of these sources is refreshed every hour. While the site is open, your browser also checks the model catalogs every hour.']],
      ['How to read the dates', ['“Released” is the release date recorded by Models.dev.', '“Listed” is when OpenRouter added the model to its catalog. It can be later than the company’s announcement.', 'All times are Malaysia time (MYT).']],
      ['How the summaries are written', ['For the newest ChatGPT, Claude and DeepSeek version on the home page, an editor writes the strengths and example after checking the official source.', 'Other summaries restate the catalog description using fixed keyword rules and are labelled “Auto-summarized from the catalog description”. They are not written by an AI model.', 'Open the linked source before relying on a capability, price or date.']],
      ['AI Class', ['Instructor recommendations are an editorial choice. Advertising space is marked separately.']],
      ['Corrections and code', ['The site’s code is public on GitHub. To report a mistake, open an issue there.', 'Product and company names belong to their owners.']]
    ]
  },
  'zh-Hans': {
    title: '关于 AI Radar · 数据来源与日期说明', link: '关于 AI Radar', back: '返回 AI Radar →', h1: '关于 AI Radar',
    description: 'AI Radar 追踪 ChatGPT、Claude、DeepSeek 的各个版本，以及 OpenRouter 和 Models.dev 公开目录里的其他 AI 模型，并收录 OpenAI 和 Google 的官方 AI 新闻，提供中文、英文和马来文。',
    intro: 'AI Radar 帮你为一项工作挑选合适的 AI 模型，看清每个版本改了什么，也能补看错过的更新。网站提供简体中文、英文和马来文。',
    sections: [
      ['数据从哪里来', ['模型资料来自 OpenRouter 和 Models.dev 的公开目录，只收录部分厂商。', '新闻来自 OpenAI 和 Google AI 博客的官方 RSS，每条都附原文链接。', '这些来源每小时汇总一次。网页开着的时候，浏览器也会每小时检查一次模型目录。']],
      ['日期怎么看', ['“发布”是 Models.dev 记录的发布日期。', '“收录”是 OpenRouter 把模型加进目录的时间，可能比厂商公布的时间晚。', '所有时间都是马来西亚时间（MYT）。']],
      ['介绍是怎么写的', ['首页 ChatGPT、Claude、DeepSeek 的最新版本，强项和用例由编辑查过官方来源后撰写。', '其他介绍按固定的关键词规则整理目录原文，并标明“根据目录说明自动整理”，不是由 AI 模型生成的。', '要依赖某项功能、价格或日期之前，请先打开来源链接确认。']],
      ['AI 课程', ['老师推荐属于编辑选择，广告位会另外标明。']],
      ['纠错与源代码', ['网站的代码公开在 GitHub。发现错误可以在那里提交 issue。', '产品和公司名称归其所有者。']]
    ]
  },
  ms: {
    title: 'Tentang AI Radar · sumber data dan tarikh', link: 'Tentang AI Radar', back: 'Kembali ke AI Radar →', h1: 'Tentang AI Radar',
    description: 'AI Radar menjejak versi ChatGPT, Claude dan DeepSeek serta model AI lain daripada katalog awam OpenRouter dan Models.dev, bersama berita AI rasmi daripada OpenAI dan Google, dalam bahasa Inggeris, Cina dan Melayu.',
    intro: 'AI Radar membantu anda memilih model AI untuk sesuatu tugas, melihat perubahan dalam setiap versi dan mengikuti kemas kini yang terlepas. Laman ini tersedia dalam bahasa Inggeris, Cina Ringkas dan Melayu.',
    sections: [
      ['Dari mana data diperoleh', ['Senarai model diambil daripada katalog awam OpenRouter dan Models.dev, untuk penyedia terpilih.', 'Berita diambil daripada suapan RSS rasmi OpenAI dan blog AI Google. Setiap berita dipautkan kepada artikel asal.', 'Sumber ini dikemas kini setiap jam. Semasa laman dibuka, pelayar anda juga menyemak katalog model setiap jam.']],
      ['Cara membaca tarikh', ['“Dilancarkan” ialah tarikh pelancaran yang direkodkan oleh Models.dev.', '“Disenaraikan” ialah tarikh OpenRouter menambah model ke dalam katalognya. Tarikh ini mungkin lebih lewat daripada pengumuman syarikat.', 'Semua waktu mengikut waktu Malaysia (MYT).']],
      ['Cara ringkasan ditulis', ['Untuk versi terbaharu ChatGPT, Claude dan DeepSeek di halaman utama, editor menulis kekuatan dan contoh selepas menyemak sumber rasmi.', 'Ringkasan lain menyusun semula keterangan katalog menggunakan peraturan kata kunci tetap dan dilabel “Diringkaskan secara automatik daripada keterangan katalog”. Ringkasan ini tidak ditulis oleh model AI.', 'Buka pautan sumber sebelum bergantung pada sesuatu keupayaan, harga atau tarikh.']],
      ['AI Class', ['Cadangan pengajar ialah pilihan editorial. Ruang iklan ditanda secara berasingan.']],
      ['Pembetulan dan kod', ['Kod laman ini terbuka di GitHub. Untuk melaporkan kesilapan, buka issue di sana.', 'Nama produk dan syarikat adalah milik pemiliknya.']]
    ]
  }
}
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
const ldJson = o => JSON.stringify(o).replaceAll('<', '\\u003c')
const providers = {openai: 'OpenAI', anthropic: 'Anthropic', deepseek: 'DeepSeek'}
const alternates = sub => [...langs.map(([d, c]) => [c, d]), ['x-default', '']]

// One page shell for the static pages: head with canonical, language alternates, link preview tags and
// structured data, then the site header. sub is the path below the language folder, such as models/gpt-5/.
function shell({dir, code, sub, title, description, ld, body, nav = 'models', L}) {
  const up = '../'.repeat((dir ? 1 : 0) + sub.split('/').filter(Boolean).length)
  const options = langs.map(([dd], n) => `<option value="${up}${dd}${sub}"${dd === dir ? ' selected' : ''}>${['English', '简体中文', 'Bahasa Melayu'][n]}</option>`)
  const url = site + dir + sub
  return `<!doctype html><html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">` +
    alternates().map(([c, dd]) => `<link rel="alternate" hreflang="${c}" href="${site}${dd}${sub}">`).join('') +
    [['og:site_name', 'AI Radar'], ['og:type', 'website'], ['og:title', title], ['og:description', description], ['og:url', url], ['og:image', site + 'og.jpg'],
      ['og:image:width', '1200'], ['og:image:height', '630'], ['og:locale', {en: 'en_US', 'zh-Hans': 'zh_CN', ms: 'ms_MY'}[code]]]
      .map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('') + `<meta name="twitter:card" content="summary_large_image">` +
    `<script type="application/ld+json">${ldJson({'@context': 'https://schema.org', '@graph': [{'@type': 'WebSite', '@id': site + '#website', name: 'AI Radar', url: site, inLanguage: ['en', 'zh-Hans', 'ms']}, ...ld(url)]})}</script>` +
    `<link rel="icon" href="${up}icon-192.png"><link rel="apple-touch-icon" href="${up}icon-180.png"><meta name="theme-color" content="#102637"><style>${css}</style></head><body>` +
    `<header><nav><a class="brand line" href="${up}${dir}">${mark}AI Radar <small class=wide>${esc(L.tagline)}</small></a><div class=line>` +
    `<select id=language aria-label="Language" onchange="try{localStorage.setItem('radarLang',['0','1','2'][this.selectedIndex])}catch(e){}location.href=this.value">${[1, 0, 2].map(n => options[n]).join('')}</select>` +
    `<a id=newsbtn class=navlink href="${up}${dir}news/">${esc(L.news)}</a><a id=navbtn class="navlink${nav === 'models' ? ' sel' : ''}" href="${up}${dir}models/">${esc(L.models)}</a>` +
    `<a id=classbtn class=navlink href="${up}${dir}class/"><span class="jewels" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></span>AI Class<span class="tipstar" aria-hidden="true">✦</span></a></div></nav></header>` +
    body(up) + `</body></html>`
}
const write = (rel, html) => { fs.mkdirSync(path.join(out, rel), {recursive: true}); fs.writeFileSync(path.join(out, rel, 'index.html'), html) }

const modelUrls = []
for (const [dir, code] of langs) {
  const d = exports[dir], L = d.labels
  for (const fam of d.families) for (const m of fam.models) {
    if (!m.slug || fs.existsSync(path.join(out, `${dir}models/${m.slug}`))) throw Error(`Missing or duplicate model slug: ${m.name}`)
    const sub = `models/${m.slug}/`, kind = m.i ? L.released : L.listed
    const description = `${m.name} (${fam.name}) · ${m.date} ${kind}. ${L.strong}: ${m.strong}. ${m.use}`.slice(0, 300)
    // The model itself is described as a CreativeWork made by its provider. Only a Models.dev release date is
    // given as datePublished; a catalog listing date is not a release date.
    const ld = url => [{'@type': 'WebPage', '@id': url, url, name: `${m.name}: ${L.about}`, description, inLanguage: code, isPartOf: {'@id': site + '#website'},
      breadcrumb: {'@id': url + '#breadcrumb'}, about: {'@type': 'CreativeWork', name: m.name, identifier: m.id, ...(m.i ? {datePublished: m.date} : {}),
        ...(providers[fam.id] ? {creator: {'@type': 'Organization', name: providers[fam.id]}} : {})}},
      {'@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [['AI Radar', site + dir], [L.models, site + dir + 'models/'], [m.name, url]]
        .map(([name, item], i) => ({'@type': 'ListItem', position: i + 1, name, item}))}]
    write(dir + sub, shell({dir, code, sub, title: `${m.name}: ${L.about} · AI Radar`, description, ld, L, body: up =>
      `<main><article class=modelpage style="--accent:${fam.accent};--wash:${fam.wash}"><p class=crumb><a href="${up}${dir}models/">${esc(L.models)}</a> › ${esc(fam.name)}</p><h1>${esc(m.name)}</h1>` +
      `<div class=idcard>${fam.water}<strong>${fam.logo}${esc(fam.name)}</strong><code>${esc(m.id)}</code><div class=line><span>${esc(m.date)} ${esc(kind)}</span>` +
      m.tags.map(t => `<span>${esc(t)}</span>`).join('') + (m.context ? `<span>${esc(m.context)} ${esc(L.context)}</span>` : '') + `</div></div>` +
      [[L.strong, m.strong], [L.use, m.use]].map(([b, p]) => `<div class=featurebox><div><b>${esc(b)}</b><p>${esc(p)}</p></div></div>`).join('') +
      (m.auto ? `<small class=autonote>${esc(L.auto)}</small>` : '') +
      (m.info ? `<details class=notes><summary>${esc(L.original)}</summary><p>${esc(m.info)}</p></details>` : '') +
      `<h2>${esc(L.sources)}</h2><div class=sources>` + m.sources.map(v => `<a target=_blank rel=noopener href="${esc(v.url)}">${v.i ? 'Models.dev' : 'OpenRouter'} ↗<small>${esc(v.date)} ${esc(v.i ? L.releaseDate : L.listing)}</small></a>`).join('') + `</div>` +
      `<h2>${esc(fam.name)} · ${esc(L.history)}</h2><div class=history>` +
      fam.models.map(v => `<a class=notice href="${up}${dir}models/${v.slug}/"${v.slug === m.slug ? ' aria-current="page"' : ''}><small>${esc(v.date)} ${esc(v.i ? L.released : L.listed)}</small><br><b>${esc(v.name)}</b></a>`).join('') + `</div>` +
      `<a class=pagelink href="${up}${dir}models/">${esc(L.open)}</a><footer>${esc(L.note)} <a href="${up}${dir}about/">${esc(about[code].link)}</a></footer></article></main>`}))
    if (!dir) modelUrls.push(m.slug)
  }
  // About page: what the site does, where the data comes from and how to read it. Facts only from the
  // project's own documentation; no claims about who runs it.
  const A = about[code]
  write(dir + 'about/', shell({dir, code, sub: 'about/', title: A.title, description: A.description, L, nav: '',
    ld: url => [{'@type': 'AboutPage', '@id': url, url, name: A.title, description: A.description, inLanguage: code, isPartOf: {'@id': site + '#website'}}],
    body: up => `<main><article class=modelpage style="--accent:#5ec8f2;--wash:#e9f6fc"><h1>${esc(A.h1)}</h1><p>${esc(A.intro)}</p>` +
      A.sections.map(([h, items]) => `<h2>${esc(h)}</h2><ul>` + items.map(i => `<li>${esc(i)}</li>`).join('') + `</ul>`).join('') +
      `<p><a class=pagelink target=_blank rel=noopener href="https://github.com/topapp-my/ai-radar">GitHub ↗</a></p><a class=pagelink href="${up}${dir}">${esc(A.back)}</a></article></main>`}))
}
console.log(`${modelUrls.length} model pages per language`)

for (const f of copied) fs.copyFileSync(path.join(root, f), path.join(out, f))

const today = new Date().toISOString().slice(0, 10)
const subs = [...sections.map(([sub]) => sub), 'about/', ...modelUrls.map(slug => `models/${slug}/`)]
const urls = subs.flatMap(sub => langs.map(([dir]) => {
  const alt = alternates().map(([code, d]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${site}${d}${sub}"/>`).join('')
  return `<url><loc>${site}${dir}${sub}</loc><lastmod>${today}</lastmod>${alt}</url>`
}))
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
// Crawlers read robots.txt and llms.txt only at a domain's root, so these files take effect once the site has its own domain.
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`)
// llms.txt: a plain summary for AI tools, in English, with every model page and its key facts.
const en = exports[''], E = en.labels
fs.writeFileSync(path.join(out, 'llms.txt'), [
  '# AI Radar', '',
  '> ' + about.en.description, '',
  'Dates are either a release date (from Models.dev) or the date a model was listed in the OpenRouter catalog, which can be later than the announcement. Times are Malaysia time. The snapshot behind these pages is refreshed every hour. Summaries marked automatic restate the catalog description; always check the linked source.', '',
  '## Main pages', '',
  `- [Home](${site}): the latest ChatGPT, Claude and DeepSeek versions with strengths and an example`,
  `- [AI model directory](${site}models/): models from OpenRouter and Models.dev by provider, type and date`,
  `- [AI news](${site}news/): official OpenAI and Google AI announcements and new model listings`,
  `- [AI classes](${site}class/): AI instructors and workshops in Malaysia`,
  `- [About](${site}about/): data sources, dates and how summaries are written`,
  `- Chinese pages are under ${site}zh/ and Malay pages under ${site}ms/`, '',
  ...en.families.flatMap(fam => [`## ${fam.name} versions`, '', ...fam.models.map(m =>
    `- [${m.name}](${site}models/${m.slug}/): ${m.i ? 'released' : 'listed'} ${m.date}. ${E.strong}: ${m.strong}${m.auto ? ' (automatic)' : ''}.`), ''])
].join('\n'))
console.log(`Built ${urls.length} pages for ${site}`)
