import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {LANGS, ROUTE_SLUGS} from '../src/i18n/routes.js'

const read = file => readFile(file, 'utf8').then(s => s.replaceAll('\r','').trim())
const site = 'https://bo-tic.com'
const reference = (process.env.BOTIC_REFERENCE || 'revisio/produccio') + '/'
const sitemap = await read('dist/sitemap.xml')
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,s]) => {
  const u = new URL(s)
  assert.equal(u.origin, site)
  return u.pathname
})
assert.equal(new Set(paths).size, 36)
const bundle = async base => {
  const html = await read(base + 'ca/index.html')
  const path = html.match(/src="\/(assets\/index-[\w-]+\.js)"/)[1]
  return read(base + path)
}
const tracking = /gtmId:"GTM-TLXRXFPC",gaId:void 0,enabled:\["bo-tic.com","www.bo-tic.com"\].includes\(window.location.hostname\)/
const js = await bundle('dist/')
assert.match(js, tracking, 'Missing production GTM or incorrect hostname gate')
for (const event of ['reservation_click','gift_click','page_view','botic_consent','analytics_storage','utm_campaign']) assert(js.includes(event),event)
const compare = process.argv.includes('--compare')
if (compare) {
  assert.match(await bundle(reference), tracking)
  for (const file of ['sitemap.xml','robots.txt','config.json']) assert.equal(await read('dist/'+file),await read(reference+file),file)
}
for (const path of paths) {
  const lang = path.split('/')[1]
  assert(LANGS.includes(lang))
  const html = await read('dist' + path + 'index.html')
  const reservations = '/' + lang + '/' + ROUTE_SLUGS[lang].reserves + '/'
  assert(html.includes('href="' + reservations + '"'), path+' internal link')
  assert(html.includes('href="' + reservations + '#preus"'), path+' price link')
  assert(html.includes('href="mailto:restaurant@bo-tic.com"') && html.includes('class="group-mail'),path+' group notice')
  assert(!html.includes('?prova=') && !html.includes('href="#reserva"'),path)
  const direct = [...html.matchAll(/<a [^>]*href="https:\/\/bo-tic\.myrestoo\.net\/([^/]+)\/reservar"[^>]*>/g)]
  assert(direct.length >= 3,path)
  for (const [tag,language] of direct) {
    assert.equal(language,lang)
    assert(tag.includes('target="_blank"') && tag.includes('rel="noopener"'),path)
  }
  if (path === reservations) {
    const cards = html.split('class="bp-grid">')[1].split('</section>')[0]
    assert.deepEqual([...cards.matchAll(/<strong>(\d+)\s*€/g)].map(m=>Number(m[1])), [190,250,250,190,90], path)
  }
  if (compare) {
    const live = await read(reference.slice(0,-1)+path+'index.html')
    for (const pattern of [/<title>.*?<\/title>/gs, /<meta\b[^>]*>/g, /<link rel="(?:canonical|alternate)"[^>]*>/g, /<script[^>]*application\/ld\+json[^>]*>.*?<\/script>/gs, /<h1\b.*?<\/h1>/gs, /<img\b[^>]*>/g]) {
      assert.deepEqual(html.match(pattern),live.match(pattern),path+' '+pattern)
    }
  }
}
console.log('PASS · GTM, booking links, groups, prices and 36 URLs' + (compare ? ' compared with live snapshot' : ''))
