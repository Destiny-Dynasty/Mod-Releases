import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const styles = new Map([
  ['destiny-dynasty', ['Destiny Dynasty', 0xe7b65a]],
  ['destiny-combat', ['Destiny Combat', 0xd96055]],
  ['destinykingdoms', ['Destiny Kingdoms', 0x9581ee]],
  ['destiny-banking', ['Destiny Banking', 0x4fba94]],
  ['destiny-engine', ['Destiny Engine', 0x619dee]]
])

function paginate(text) {
  const pages = []
  while (text.length > 3300) {
    let cut = text.lastIndexOf('\n', 3300)
    if (cut < 1600) cut = text.lastIndexOf(' ', 3300)
    if (cut < 1600) cut = 3300
    if (/[\uD800-\uDBFF]/.test(text[cut - 1])) cut--
    pages.push(text.slice(0, cut).trimEnd())
    text = text.slice(cut).trimStart()
  }
  if (text) pages.push(text)
  return pages
}

export function cards(release) {
  if (release.draft || release.prerelease) return []
  const match = /^mod-([a-z0-9][a-z0-9-]{0,63})-(\d+\.\d+\.\d+[0-9A-Za-z.+_-]{0,100})$/.exec(release.tag_name)
  if (!match) return []
  const [, id, version] = match
  const lines = (release.body || '').replaceAll('\r', '').split('\n')
  const markers = lines.flatMap((line, i) => /^<!-- discord:(start|end) -->$/.test(line.trim()) ? [i] : [])
  if (!markers.length) return []
  if (markers.length !== 2 || !lines[markers[0]].includes(':start')) throw Error('Revisa los delimitadores de Discord.')
  const text = lines.slice(markers[0] + 1, markers[1]).join('\n')
    .replace(/^### Novedades de la .*$/gm, '')
    .replace(/^#{1,6}\s+([^\n]+)/gm, '### $1').trim()
  if (!text) throw Error('Bloque vacío.')
  if ((text.match(/^### Para el staff[ \t]*$/gim) || []).length > 1) throw Error('Agrupa las notas del staff en un solo apartado.')
  const [name, color] = styles.get(id) ?? [id.replaceAll('-', ' ').replace(/\b[a-z]/g, c => c.toUpperCase()), 0x59b9be]
  const link = 'https://github.com/Destiny-Dynasty/Mod-Releases/releases/tag/' + encodeURIComponent(release.tag_name)
  const display = content => ({type: 10, content})
  return paginate(text).map((part, i, pages) => ({
    flags: 32768, allowed_mentions: {parse: []},
    components: [{type: 17, accent_color: color, components: [
      display('## ' + name + '  ·  ' + version + (pages.length > 1 ? '  (' + (i+1) + '/' + pages.length + ')' : '')),
      {type: 14, divider: true, spacing: 1},
      ...part.split(/(?=^### Para el staff[ \t]*$)/im).flatMap((section, index) => [
        ...(index ? [{type: 14, divider: true, spacing: 2}] : []),
        display(section.trim().replace(/^### Para el staff[ \t]*$/im, '### 🔒 Para el staff'))
      ]),
      {type: 14, divider: true, spacing: 1},
      display('-# ' + id + '   ·   [Ver versión en GitHub](' + link + ')')
    ]}]
  }))
}

export async function deliver(messages, secret, request = fetch, pause = sleep) {
  if (!messages.length) return
  const hook = /^https:\/\/(?:(?:canary|ptb)\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/(\d+\/[\w-]+)$/.exec(secret?.trim())
  if (!hook) throw Error('Falta DISCORD_UPDATES_WEBHOOK o su formato es incorrecto.')
  const endpoint = 'https://discord.com/api/webhooks/' + hook[1]
  for (const [index, message] of messages.entries()) {
    for (let attempt = 0; ; attempt++) {
      const check = message === null
      const response = await request(endpoint + (check ? '' : '?wait=true&with_components=true'), {
        redirect: 'error', signal: AbortSignal.timeout(15000),
        ...(check ? {} : {method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(message)})
      }).catch(() => { throw Error('Error de red al conectar con Discord. Comprueba el canal antes de reintentar.') })
      if (response.status === 429 && attempt < 3) {
        const delay = Number(response.headers.get('retry-after')) || 2
        await pause(Math.min(60000, Math.max(1000, delay * 1000)))
        continue
      }
      if (!response.ok) throw Error('Discord HTTP ' + response.status + ' en parte ' + (index+1))
      const result = await response.json().catch(() => ({}))
      if (check) {
        if (result.type !== 1 || !result.name) throw Error('Se requiere un webhook entrante con nombre.')
        if (request === fetch) console.log('Webhook entrante válido con nombre configurado. Avatar personalizado ' + (result.avatar ? 'sí' : 'no'))
      } else if (result.components?.[0]?.type !== 17) throw Error('Discord no confirmó el contenedor V2.')
      break
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const messages = process.argv[2] === '--check' ? [null] :
      cards(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).release)
    await deliver(messages, process.env.DISCORD_UPDATES_WEBHOOK)
  } catch (err) {
    console.error(err.message)
    process.exitCode = 1
  }
}
