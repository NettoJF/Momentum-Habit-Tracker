// Executa um comando com todos os caches apontando para dentro do projeto.
// Uso: node scripts/local-env.mjs <comando> [args...]
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cache = join(root, '.cache')
const folders = {
  npm_config_cache: join(cache, 'npm'),
  electron_config_cache: join(cache, 'electron'),
  ELECTRON_BUILDER_CACHE: join(cache, 'electron-builder'),
  TEMP: join(cache, 'tmp'),
  TMP: join(cache, 'tmp')
}
for (const folder of Object.values(folders)) mkdirSync(folder, { recursive: true })
// Ferramentas baixadas são CommonJS; sem isto herdariam o "type": "module" do projeto e falhariam.
writeFileSync(join(cache, 'package.json'), '{ "type": "commonjs" }\n')

const env = { ...process.env, ...folders }
// Alguns terminais (ex.: VS Code) definem esta variável, que impede o Electron de abrir janelas.
delete env.ELECTRON_RUN_AS_NODE

const [command, ...args] = process.argv.slice(2)
const result = spawnSync(command, args, { stdio: 'inherit', env, cwd: root, shell: true })
process.exit(result.status ?? 1)
