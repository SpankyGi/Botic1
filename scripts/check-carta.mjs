import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createAdminFixture} from './admin-test-fixture.mjs'

const f = await createAdminFixture({preview:true})
const {token} = f.login()
const initial = f.feed()
assert.equal(initial.menus.length, 3)
assert.equal(initial.carta.plats_carta.length, 21)
assert.equal(initial.carta.carta[0].preu, 190)
for (const dish of initial.carta.plats_carta) {
  for (const lang of ['ca','es','en','fr']) {
    assert.ok(dish['nom_'+lang] && dish['descripcio_'+lang])
  }
  assert.doesNotMatch(JSON.stringify(dish), /€|75%|preu|suplement/)
}
const save = (table,id,values) => {
  const snapshot = f.call({action:'read',token}).snapshot
  const row = snapshot.data[table].find(r=>r.id===id)
  return {action:'save',token,table,id,values,requestId:randomUUID(),
    createdAt:Date.now(),recordRevision:row?._revision ?? 'new'}
}
const cat = randomUUID(), id = randomUUID()
const common = {ordre:6,actiu:'CERT',nom_ca:'Prova'}
const create = save('categories_carta',cat,common)
assert.equal(f.call({...create,token:''}).ok,false)
assert.equal(f.call(create).ok,true)
assert.equal(f.call(create).ok,true)
assert.equal(f.feed().carta.categories_carta.length,5)
const dish = save('plats_carta',id,{...common,categoria:cat})
f.failAfterWrite=true
assert.equal(f.call(dish).uncertain,true)
assert.equal(f.call(dish).ok,true)
assert.equal(f.feed().carta.plats_carta.length,22)
assert.equal(f.call(save('plats_carta',id,{preu:20})).ok,false)
assert.equal(f.call(save('plats_carta',id,{categoria:'missing'})).ok,false)
assert.equal(f.call(save('categories_carta',cat,{amagar_titol:'sí'})).ok,false)
for (const flag of ['CERT','FALS']) {
  assert.equal(f.call(save('categories_carta',cat,{amagar_titol:flag})).ok,true)
  const data = f.feed().carta
  const category = data.categories_carta.find(c => c.id===cat)
  assert.equal(category.amagar_titol,flag)
  assert.equal(category.nom_ca,common.nom_ca)
  assert.equal(data.plats_carta.length,22)
}
assert.equal(f.call(save('categories_carta',cat,{actiu:'FALS'})).ok,true)
assert.equal(f.feed().carta.plats_carta.length,21)
assert.equal(f.call(save('plats_carta',id,{categoria:'entrants'})).ok,true)
assert.equal(f.feed().carta.plats_carta.length,22)
assert.equal(f.call(save('plats_carta',id,{actiu:'FALS'})).ok,true)
assert.equal(f.feed().carta.plats_carta.length,21)
assert.equal(f.call(save('carta','carta',{mostrar_preu:'FALS'})).ok,true)
assert.equal(f.feed().carta.carta[0].preu,undefined)
assert.equal(f.call(save('carta','carta',{actiu:'FALS'})).ok,true)
assert.equal(f.feed().carta,null)
assert.deepEqual(f.feed().menus,initial.menus)
console.log('PASS · carta, traduccions, altes, reintents, categories, arxiu, visibilitat i preu')
