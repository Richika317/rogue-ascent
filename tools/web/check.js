import { readFileSync } from 'node:fs'
import { ESLint } from 'eslint'
const html = readFileSync('../../index.html', 'utf8')
const lint = new ESLint({overrideConfigFile:true,overrideConfig:{
  languageOptions:{sourceType:'script'},
  rules:{'no-dupe-args':'error','no-unreachable':'warn','no-dupe-keys':'warn'}
}})
let count = 0
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (!match[2].trim() || /type=["']application/.test(match[1])) continue
  const [result] = await lint.lintText(match[2])
  const offset = html.slice(0,match.index).split('\n').length - 1
  for (const m of result.messages) console.log('index.html',offset+m.line,m.message)
  if (result.errorCount) process.exitCode = 1
  count++
}
if (!count) throw Error('Missing game scripts')
console.log(count, 'inline scripts checked')
