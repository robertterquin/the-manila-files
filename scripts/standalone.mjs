// Pack Vite's static build for opening directly from disk, without a server.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const read = (name) => readFileSync(join(dist, name), 'utf8')
function data(name, mime) {
  return 'data:' + mime + ';base64,' + readFileSync(join(dist, name)).toString('base64')
}

const artCache = new Map()
function artData(name) {
  if (!artCache.has(name)) {
    artCache.set(name, data('art/' + name + '.webp', 'image/webp'))
  }
  return artCache.get(name)
}

const page = read('index.html')
const jsPath = page.match(/<script[^>]+src="\.\/([^"]+)"/)?.[1]
const cssPath = page.match(/rel="stylesheet"[^>]*href="\.\/([^"]+)"/)?.[1]
if (!jsPath || !cssPath) throw new Error('Expected one script and one stylesheet from Vite')

// Deduplicate repeated ./art/<name>.webp string literals into one shared lookup map
// instead of duplicating ~192 copies of 68 base64 WebP payloads (~53 MB -> ~18 MB).
const artTable = {}
const rawScript = read(jsPath)
  .replaceAll(/(['"`])\.\/art\/([a-z0-9_-]+)\.webp\1/g, (_, _quote, name) => {
    if (!(name in artTable)) artTable[name] = artData(name)
    return '__MF_ART__[' + JSON.stringify(name) + ']'
  })
  .replaceAll(/\.\/art\/([a-z0-9_-]+)\.webp/g, (_, name) => artData(name))
  .replaceAll(/<\/script/gi, '<\\/script')
const script = 'const __MF_ART__=' + JSON.stringify(artTable) + ';\n' + rawScript
const css = read(cssPath)
  .replaceAll(
    /url\(['"]?\.\/(.*?\.woff2)['"]?\)/g,
    (_, font) => 'url(' + data('assets/' + font, 'font/woff2') + ')',
  )
  .replaceAll(/\.\.\/art\/([a-z0-9_-]+)\.webp/g, (_, name) => artData(name))
const html = page
  .replace(/<script[^>]*><\/script>/, '')
  .replaceAll(/<link rel="preload"[^>]+>/g, '')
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
  ].every((name) => html.includes(artData(name)))
) {
  throw new Error('Incomplete offline bundle')
}
writeFileSync(join(dist, 'The-Manila-Files.html'), html)
const mb = (Buffer.byteLength(html, 'utf8') / (1024 * 1024)).toFixed(2)
console.log(`Standalone pilot written to dist/The-Manila-Files.html (${mb} MB, ${Object.keys(artTable).length} unique art assets)`)
