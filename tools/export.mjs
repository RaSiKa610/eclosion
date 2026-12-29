import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(resolve(root, path), 'utf8')
const destination = resolve(root, 'dist')
const licences = readdirSync(resolve(root, 'fonts'))
  .filter(name => name.endsWith('.txt'))
  .map(name => read('fonts/' + name)).join('\n').replaceAll('*/', '* /')
const html = read('index.html')
  .replace('</head>', () => '<style>/*\n' + licences + '\n*/</style>\n</head>')
  .replace(/<link rel="stylesheet" href="([\w.-]+\.css)">/g,
    (_, file) => '<style>\n' + read(file) + '</style>')
  .replace(/fonts\/[\w-]+\.woff2/g, path =>
    'data:font/woff2;base64,' + readFileSync(resolve(root, path)).toString('base64'))
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g,
    (_, file) => '<script>\n' + read(file) + '</script>')
  .replace(/media\/[\w-]+\.(webp|png)/g, (path, type) =>
    'data:image/' + type + ';base64,' + readFileSync(resolve(root, path)).toString('base64'))

mkdirSync(destination, { recursive: true })
writeFileSync(resolve(destination, 'Eclosion.html'), html)
