// Bundles a browser client and everything it imports into one HTML file
//
// Supports only `import Name from '...'` and `export default`
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname, relative, basename } from 'path'

/** @type {Map<string, string | null>} */
const ids = new Map()
/** @type {string[]} */
const out = []
let count = 0
const importRe = /^\s*import\s+(\w+)\s+from\s+['"](.+?)['"];?[ \t]*$/gm

/**
 * Adds a module (after its imports) to `out` and returns the name it is bound to.
 * @param {string} f absolute path
 * @returns {string}
 */
function add(f) {
  const known = ids.get(f)
  if (known) return known
  if (ids.has(f)) throw new Error('circular import of ' + f)
  ids.set(f, null)
  let src = readFileSync(f, 'utf8')
  src = src.replace(importRe, (_, name, p) => `const ${name} = ${add(resolve(dirname(f), p))}`)
  if (/^\s*(import|export)\s(?!default)/m.test(src)) throw new Error('unsupported syntax in ' + f)
  const id = `__module${++count}`
  ids.set(f, id)
  const hasDefault = /^export default /m.test(src)
  src = src.replace(/^export default /m, 'const __default = ')
  out.push(`// ${relative(process.cwd(), f)}\nconst ${id} = (() => {\n${src}\n${hasDefault ? 'return __default' : ''}\n})()\n`)
  return id
}

const [entry] = process.argv.slice(2)
if (!entry) {
  console.error('usage: node bundle.js <entry Client.js>')
  process.exit(1)
}
add(resolve(entry))
const title = basename(entry, '.js').replace(/Client$/, '')
writeFileSync(`${title}.html`, `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${title}</title>
</head>
<body>
    <script type="module">
${out.join('\n')}
    </script>
</body>
</html>
`)
