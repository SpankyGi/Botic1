import AdminCarta from './AdminCarta'
import { useEffect, useRef, useState } from 'react'
import { adminRequest, saveAdminRecord } from '../services/adminApi'
import { clearMenusCache } from '../services/menusCache'
import './Admin.css'

const languages = { ca: 'Català', es: 'Castellà', fr: 'Francès', en: 'Anglès' }
const isActive = value => value === true || value === 'CERT'

function EditRecord({ categories, record, draft, onDraftChange, table, onSave, busy, onCancel }) {
  const config = table === 'carta'
  const dish = table === 'plats_carta'
  const carta = config || dish || table === 'categories_carta'
  const change = (key, value) => onDraftChange({ ...draft, [key]: value })
  const save = e => {
    e.preventDefault()
    const keys = ['ordre', 'actiu', ...Object.keys(languages).map(l => `nom_${l}`)]
    if (config || table === 'menus') keys.push('preu')
    if (table === 'categories_carta') keys.push('amagar_titol')
    if (config) keys.push('mostrar_preu', ...Object.keys(languages).flatMap(l => [`subtitol_${l}`, `nota_${l}`]))
    if (dish) keys.push('categoria','allergens', ...Object.keys(languages).map(l => `descripcio_${l}`))
    if (table === 'plats') keys.push(...Object.keys(languages).map(l => `descripcio_${l}`), 'allergens', 'suplement')
    if (table === 'avisos') keys.push('inici', 'fi')
    onSave(table, record.id, Object.fromEntries(keys.map(k => [k, ['actiu','mostrar_preu','amagar_titol'].includes(k) ? (isActive(draft[k]) ? 'CERT' : 'FALS') : ['ordre', 'preu', 'suplement'].includes(k) ? (k === 'suplement' && !draft[k] ? '' : Number(draft[k])) : String(draft[k] ?? '')])))
  }
  return <form className="admin-editor" onSubmit={save}>
    <fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0}}>
    <h2>{record._revision === 'new' ? (dish ? 'Nou plat' : 'Nova categoria') : record.nom_ca || 'Editar contingut'}</h2>
    {table === 'categories_carta' && <p>Per mostrar els plats sense el títol, marca «Visible a la web» i «Amagar el títol». S’aplica a tots els idiomes i a la imatge de la carta.</p>}
    <div className="admin-options">
      <label className="admin-check"><input type="checkbox" checked={isActive(draft.actiu)} onChange={e => change('actiu', e.target.checked ? 'CERT' : 'FALS')} /> Visible a la web</label>
      {table === 'categories_carta' && <label className="admin-check"><input type="checkbox" checked={isActive(draft.amagar_titol)} onChange={e => change('amagar_titol', e.target.checked ? 'CERT' : 'FALS')} /> Amagar el títol</label>}
      <label>Ordre<input type="number" min="1" required value={draft.ordre} onChange={e => change('ordre', e.target.value)} /></label>
      {dish && <label>Categoria<select value={draft.categoria} onChange={e => change('categoria',e.target.value)}>
        {categories.map(c => <option key={c.id} value={c.id}>{c.nom_ca}{!isActive(c.actiu) && ' · Oculta'}</option>)}
      </select></label>}
      {config && <label className="admin-check"><input type="checkbox" checked={isActive(draft.mostrar_preu)} onChange={e => change('mostrar_preu', e.target.checked ? 'CERT' : 'FALS')} /> Mostrar preu orientatiu i nota</label>}
      {(config || table === 'menus') && <label>{config ? 'Preu orientatiu (€)' : 'Preu (€)'}<input type="number" min="0.01" step="0.01" required value={draft.preu} onChange={e => change('preu', e.target.value)} /></label>}
    </div>
    <div className="admin-languages">{Object.entries(languages).map(([lang, name]) => <fieldset key={lang}>
      <legend>{name}</legend>
      <label>{table === 'avisos' ? 'Text de l’avís' : 'Nom / text'}<textarea required={carta && lang === 'ca'} rows={3} value={draft[`nom_${lang}`] ?? ''} onChange={e => change(`nom_${lang}`, e.target.value)} /></label>
      {config && <>
        <label>Subtítol<input value={draft[`subtitol_${lang}`] ?? ''} onChange={e => change(`subtitol_${lang}`,e.target.value)} /></label>
        <label>Nota del preu<textarea rows={3} value={draft[`nota_${lang}`] ?? ''} onChange={e => change(`nota_${lang}`,e.target.value)} /></label>
      </>}
      {(dish || table === 'plats') && <label>Descripció (opcional)<textarea rows={2} value={draft[`descripcio_${lang}`] ?? ''} onChange={e => change(`descripcio_${lang}`, e.target.value)} /></label>}
    </fieldset>)}</div>
    {table === 'avisos' && <div className="admin-options"><label>Des del dia<input type="date" value={draft.inici || ''} onChange={e => change('inici', e.target.value)} /></label><label>Fins al dia (inclòs)<input type="date" value={draft.fi || ''} onChange={e => change('fi', e.target.value)} /></label><p>Horari de l’Empordà. Deixa les dates buides si no té límit.</p></div>}
    {dish && <label>Al·lèrgens<input value={draft.allergens || ''} onChange={e => change('allergens', e.target.value)} /></label>}
    {table === 'plats' && <div className="admin-options"><label>Al·lèrgens<input value={draft.allergens || ''} onChange={e => change('allergens', e.target.value)} /></label><label>Suplement (€)<input type="number" min="0" step="0.01" value={draft.suplement ?? ''} onChange={e => change('suplement', e.target.value)} /></label></div>}
    <div className="admin-actions"><button type="submit" disabled={busy}>{busy ? 'Desant…' : 'Desar canvis'}</button><button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel·lar</button></div>
    <p className="admin-help">En desar, el canvi s’aplica al web quan es renova la memòria cau (fins a 10 minuts). Els camps buits d’un idioma es mantenen buits.</p>
    </fieldset>
  </form>
}

export default function Admin() {
  const [session, setSession] = useState(null)
  const [snapshot, setSnapshot] = useState(null)
  const [menu, setMenu] = useState('degustacio')
  const [edit, setEdit] = useState(null)
  const pendingSave = useRef(null)
  const [busy, setBusy] = useState(false)
  const [slow, setSlow] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    setSlow(false)
    if (!busy) return
    const timer = setTimeout(() => setSlow(true), 10000)
    return () => clearTimeout(timer)
  }, [busy])
  useEffect(() => {
    document.title = 'Administració · Bo.TiC'
    let meta = document.querySelector('meta[name="robots"]')
    const previous = meta?.content
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta) }
    meta.content = 'noindex, nofollow'
    return () => { if (previous != null) meta.content = previous; else meta.remove() }
  }, [])
  useEffect(() => {
    if (!edit) return
    const warn = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [edit])
  const run = async task => { setBusy(true); setError(''); setMessage(''); try { await task() } catch (e) { setError(e.message); if (e.code === 'SESSION_EXPIRED') setSession(null) } finally { setBusy(false) } }
  const login = e => {
    e.preventDefault()
    const form = e.currentTarget, fields = new FormData(form)
    run(async () => { const result = await adminRequest({ action: 'login', user: fields.get('user'), password: fields.get('password') }); form.reset(); setSession(result.token); setSnapshot(result.snapshot) })
  }
  const save = (table, id, values) => run(async () => {
    const signature = JSON.stringify({table, id, values, base: edit.record._revision})
    if (!pendingSave.current || pendingSave.current.signature !== signature) {
      pendingSave.current = { signature, payload: { action: 'save', revision: snapshot.revision, table, id, values,
        ...(snapshot.protocol === 2 ? { requestId: crypto.randomUUID(), createdAt: Date.now(), recordRevision: edit.record._revision } : {}) } }
    }
    let result
    try {
      result = await saveAdminRecord({ ...pendingSave.current.payload, token: session })
    } catch (error) {
      if (error.snapshot) setSnapshot(error.snapshot)
      throw error
    }
    pendingSave.current = null
    setSnapshot(result.snapshot); setEdit(null); clearMenusCache(); setMessage('Canvis desats i confirmats.')
  })
  const choose = (table, record) => { pendingSave.current = null; setEdit({ table, record, draft: {...record} }); setError(''); setMessage('') }
  const row = (table, record) => <li key={record.id}><span>{record.nom_ca || record.nom_es || record.nom_en || 'Línia sense text en català'}{!isActive(record.actiu) && <small> Ocult</small>}</span><button className="secondary" onClick={() => choose(table, record)}>Editar</button></li>
  return <main className="botic-admin">
    {import.meta.env.MODE === 'review' && <p className="admin-success">Prova local · Els canvis només duren mentre el servidor de proves està en marxa. <a href="/ca/menus/#carta" target="_blank" rel="noreferrer">Veure la carta ↗</a></p>}
    <header><a href="/ca/" aria-label="Tornar a Bo.TiC">Bo·TiC</a><span>Carta, menús i avisos</span>{session && <button className="secondary" onClick={() => run(async () => { await adminRequest({ action: 'logout', token: session }); setSession(null); setSnapshot(null); setEdit(null) })}>Sortir</button>}</header>
    {error && <p className="admin-error" role="alert">{error}</p>}{message && <p className="admin-success" role="status">{message}</p>}
    {busy && slow && <p role="status">Google està trigant a respondre. Estem comprovant el resultat; no cal tornar a prémer el botó.</p>}
    {!session ? <form className="admin-login" onSubmit={login}><p className="admin-kicker">ESPAI PRIVAT</p><h1>La vostra carta,<br />al vostre ritme.</h1><p>Editeu la carta, els menús i els avisos de Bo.TiC.</p><label>Usuari<input name="user" autoComplete="username" required /></label><label>Contrasenya<input name="password" type="password" autoComplete="current-password" required /></label><button disabled={busy}>{busy ? 'Entrant…' : 'Entrar'}</button></form> : edit ? <EditRecord categories={snapshot.data.categories_carta} key={`${edit.table}-${edit.record.id}`} {...edit} onDraftChange={draft => setEdit(e => ({...e, draft}))} onSave={save} busy={busy} onCancel={() => setEdit(null)} /> : <>
      <div className="admin-heading"><div><p className="admin-kicker">CONTINGUTS DEL WEB</p><h1>Carta, menús i avisos</h1></div><button className="secondary" disabled={busy} onClick={() => run(async () => { const r = await adminRequest({ action: 'read', token: session }); setSnapshot(r.snapshot) })}>Recarregar dades</button></div>
      <nav className="admin-tabs" aria-label="Contingut a editar">{snapshot.data.menus.map(m => <button key={m.id} aria-pressed={menu === m.id} onClick={() => setMenu(m.id)}>{m.nom_ca}</button>)}{snapshot.data.carta?.length > 0 && <button aria-pressed={menu === 'carta'} onClick={() => setMenu('carta')}>Carta</button>}<button aria-pressed={menu === 'avisos'} onClick={() => setMenu('avisos')}>Avisos</button></nav>
      {menu === 'carta' && snapshot.data.carta?.length ? <AdminCarta data={snapshot.data} choose={choose} /> : menu === 'avisos' ? <section><h2>Avisos a la web</h2><p>Activa un avís i escull quan ha d’aparèixer. Les dates són opcionals.</p><ul className="admin-rows">{snapshot.data.avisos.map(r => row('avisos', r))}</ul></section> : <>
        <ul className="admin-rows">{snapshot.data.menus.filter(m => m.id === menu).map(m => <li key={m.id}><span>{m.nom_ca} · {m.preu} €</span><button className="secondary" onClick={() => choose('menus', m)}>Preu i nom del menú</button></li>)}</ul>
        {snapshot.data.seccions.filter(s => s.menu_id === menu).sort((a,b) => a.ordre - b.ordre).map(s => <section key={s.id} className="admin-section"><div className="admin-heading"><h2>{s.nom_ca}</h2><button className="secondary" onClick={() => choose('seccions', s)}>Editar secció</button></div>{snapshot.data.grups.filter(g => g.seccio_id === s.id && g.menu_id === menu).sort((a,b) => a.ordre - b.ordre).map(g => <details key={g.id}><summary>{g.nom_ca}{!isActive(g.actiu) && ' · Ocult'}</summary><button className="secondary" onClick={() => choose('grups', g)}>Editar títol del plat / grup</button><ul className="admin-rows">{snapshot.data.plats.filter(p => p.grup_id === g.id && p.menu_id === menu).sort((a,b) => a.ordre - b.ordre).map(p => row('plats', p))}</ul></details>)}</section>)}
      </>}
      <p className="admin-help">Aquest panell actualitza la web de Bo.TiC. Els productes, preus i reserves de Restoo es gestionen a Restoo.</p>
    </>}
  </main>
}
