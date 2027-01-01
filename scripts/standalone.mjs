// Pack Vite's static build for opening directly from disk, without a server.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const read = (name) => readFileSync(join(dist, name), 'utf8')
function data(name, mime) {
  return 'data:' + mime + ';base64,' + readFileSync(join(dist, name)).toString('base64')
}

const page = read('index.html')
const jsPath = page.match(/<script[^>]+src="\.\/([^"]+)"/)?.[1]
const cssPath = page.match(/rel="stylesheet"[^>]*href="\.\/([^"]+)"/)?.[1]
if (!jsPath || !cssPath) throw new Error('Expected one script and one stylesheet from Vite')

const script = read(jsPath)
  .replaceAll(/\.\/art\/([a-z]+)\.webp/g, (_, name) => data('art/' + name + '.webp', 'image/webp'))
  .replaceAll(/<\/script/gi, '<\\/script')
const css = read(cssPath)
  .replaceAll(
    /url\(['"]?\.\/(.*?\.woff2)['"]?\)/g,
    (_, font) => 'url(' + data('assets/' + font, 'font/woff2') + ')',
  )
  .replaceAll('../art/quiapo.webp', data('art/quiapo.webp', 'image/webp'))
const html = page
  .replace(/<script[^>]*><\/script>/, '')
  .replace(/<link rel="preload"[^>]+>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('./mark.svg', data('mark.svg', 'image/svg+xml'))
  .replace('</body>', () => '<script type="module">' + script + '</script></body>')

if (
  /\.\/art\/|\.\/assets\/|\.woff2\)|<script[^>]*src=/.test(html) ||
  ![
    'terminal',
    'terminaldiff',
    'rudy',
    'quiapo',
    'cab',
    'counter',
    'shelf',
    'garage',
    'office',
    'tess',
    'lia',
    'migs',
    'ben',
    'luz',
    'cora',
    'ana',
    'streetcam',
    'countercam',
    'garagecam',
    'ending',
    'storefront',
    'storefrontdiff',
    'stockroom',
    'teahouse',
    'alley',
    'annex',
    'counting',
    'victor',
    'sally',
    'jun',
    'marco',
    'dante',
    'gina',
    'alleycam',
    'backcam',
    'binondoend',
    'records',
    'press',
    'kapehan',
    'courtyard',
    'chambers',
    'vault',
    'rafael',
    'nora',
    'tomas',
    'elena',
    'noel',
    'rosa',
    'courtyardcam',
    'vaultcam',
    'intramurosend',
    'recordsdiff',
    'piergate',
    'warehouse',
    'carenderia',
    'dockyard',
    'brokerage',
    'berth',
    'cardo',
    'cecil',
    'bong',
    'clarissa',
    'gerry',
    'arturo',
    'piercam',
    'berthcam',
    'piergatediff',
    'tondoend',
  ].every((name) => html.includes(data('art/' + name + '.webp', 'image/webp')))
) {
  throw new Error('Incomplete offline bundle')
}
writeFileSync(join(dist, 'The-Manila-Files.html'), html)
console.log('Standalone pilot written to dist/The-Manila-Files.html')
