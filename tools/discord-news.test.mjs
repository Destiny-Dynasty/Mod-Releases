import test from 'node:test'
import assert from 'node:assert/strict'
import { cards, deliver } from './discord-news.mjs'

const start = '<!-- discord:start -->'
const end = '<!-- discord:end -->'
const release = {tag_name:'mod-destiny-dynasty-0.25.0', body:['SHA',start,'#### Mejoras','- Mapa @everyone',end,'Licencia'].join('\r\n')}
const hook = 'https://discord.com/api/webhooks/' + '123/example'
test('opt-in exclusivo de releases estables', () => {
  for (const attrs of [{draft:true},{prerelease:true},{body:'normal'},{tag_name:'v1'}])
    assert.deepEqual(cards({...release,...attrs}), [])
  for (const body of [start, end+'\n'+start, release.body+ '\n'+end, start+'\n'+end])
    assert.throws(() => cards({...release,body}))
})
test('V2 respeta identidad, filtra el bloque y desactiva menciones', () => {
  const [msg] = cards(release)
  assert.deepEqual(Object.keys(msg).sort(), ['allowed_mentions','components','flags'])
  assert.equal(msg.flags,32768)
  assert.deepEqual(msg.allowed_mentions.parse, [])
  const [box] = msg.components
  assert.equal(box.type,17)
  assert.match(box.components[0].content,/Destiny Dynasty.*0.25.0/)
  assert.equal(box.components[2].content,'### Mejoras\n- Mapa @everyone')
})
test('otros mods y paginación Unicode', () => {
  const body = [start,'🍃'.repeat(5500),end].join('\n')
  const messages = cards({body,tag_name:'mod-mi-mod-1.2.3-rc.1+fabric'})
  assert.equal(messages.length,4)
  for (const m of messages) {
    const parts = m.components[0].components
    assert.match(parts[0].content,/Mi Mod/)
    assert.ok(parts.map(p => p.content).join('').length <= 4000)
    assert.doesNotMatch(parts[2].content,/[\uD800-\uDFFF]/u)
  }
})
test('el chequeo usa GET y no envía cuerpo', async () => {
  await deliver([null],hook,async (url,options) => {
    assert.equal(url,hook)
    assert.equal(options.method,undefined)
    assert.equal(options.body,undefined)
    return Response.json({type:1,name:'Test'})
  })
})
test('reintenta solo el límite de frecuencia y solicita componentes', async () => {
  let count = 0
  await deliver(cards(release),hook,async (url,options) => {
    assert.equal(url,hook+'?wait=true&with_components=true')
    assert.equal(options.method,'POST')
    return ++count === 1 ? new Response(null,{status:429}) : Response.json(JSON.parse(options.body))
  }, async () => {})
  assert.equal(count,2)
})
test('rechaza otros destinos y oculta el token en errores', async () => {
  await assert.rejects(deliver([null],hook.replace('discord.com','discord.com.example')),/formato/)
  await assert.rejects(deliver([null],hook,async () => { throw Error(hook) }),e => !e.message.includes('example'))
})
test('la sección del staff tiene separador propio', () => {
  const body = [start,'- Cambio','## Para el staff','- Privado',end].join('\n')
  const parts = cards({...release,body})[0].components[0].components
  assert.equal(parts[3].type,14)
  assert.equal(parts[4].content,'### 🔒 Para el staff\n- Privado')
})
