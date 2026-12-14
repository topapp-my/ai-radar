# AI Radar visual and interaction guide

The reference was a blue-grey automotive dashboard with translucent panels, strong alignment and restrained controls. Use that sense of depth for a model tracker. Keep the actual scene specific to AI Radar.

## Identity and layout

- Retain the selected D mark in blue and violet. The top-left logo returns home. The blue mountain and radio telescope panorama frames the home title and MYT check time. Keep live text out of image assets. og.jpg, the 1200×630 link preview image, is a crop of the banner without text.
- Keep embedded photos light. The banner is a 2172×724 WebP at quality 85 (about 60 KB) and the instructor photo a 320×400 WebP with transparency at quality 88. Resize new photos to about twice their largest displayed size before embedding. Avoid embedding full-size PNG photos, which made the page 3.9 MB.
- Use the existing blue-grey glass surfaces, readable light typography, restrained borders and consistent card grid. The manifest theme is #102637. Avoid decorative radar lines, repetitive geometric patterns and large synthetic-looking badges.
- Use recognizable embedded provider marks and faint brand watermarks on details. Fall back to the name for missing artwork. Do not substitute an unrelated mark.
- Keep the header sticky with translucent blur on scroll. AI News, AI Models and AI Class stay distinct. No extra Home button, changing button labels or intermediate redirect through Home. AI News, AI Models and AI Class are links to their own addresses, styled as the former buttons; the current one carries aria-current=page. They switch without reloading, and open in a new tab with Ctrl or middle click.
- At widths up to 900px nav and main use min(1180px,95%). At 320px that leaves about 8px per side before scrollbar effects. Preserve desktop layout. Test the last matching media rule since earlier styles can be overridden.
- Use champagne gold, a light sweep and restrained sparkles for AI Class only. Keep reduced-motion support and visible focus. Do not rely on color alone for status.

## Content hierarchy

Home keeps three stacked rows for ChatGPT/OpenAI, Claude/Anthropic and DeepSeek. Each row answers which version, when, what it does well and one practical use. Keep version details and history close. Other providers belong in the directory. Popular brands first is editorial ordering, not a measured market-share ranking.

Keep provider, version, date type and source distinct. Handwritten strengths and examples come from editors. Automatic ones only restate the catalog description and carry the small note "Auto-summarized from the catalog description". When a new flagship version reaches the home page, add a handwritten brief once its official source is checked. Each home family version also has its own page with the same content as the detail modal, the family version list and links back to the app. The home card version name links to it. The detail modal uses brand accents, sections for strengths and examples, expandable source text and an original link. Scroll long content under a persistent title and close control. The bell opens newest-first history with read state and no clear-all button.

The news grid separates latest stories, Coming Soon and model updates. Use Coming Soon alone when a release date is unconfirmed. Distinguish an article date from availability. Keep the instructor photo, recommendation and promotional space separate.

## Language and mobile

Use English on first visit and remember the selected language. Each language has its own address (root, zh/, ms/). Provide Chinese and Malay UI labels with tr in Chinese, English, Malay order. Check the localization walker as well as dynamically built markup. Keep quotes and source names accurate. The action reads Download / 下载 / Muat turun. Browser instructions may still use Install. Keep controls usable with long translated strings.
