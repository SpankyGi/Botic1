const ordered = rows => [...rows].sort((a,b) => a.ordre - b.ordre)
const enabled = value => value === true || value === 'CERT'
const visible = row => enabled(row.actiu)
const nextOrder = rows => Math.max(0, ...rows.map(r => Number(r.ordre))) + 1

export default function AdminCarta({ data, choose }) {
  const config = data.carta[0]
  const categories = ordered(data.categories_carta)
  const create = (table, fields) => choose(table, {
    ...fields, id: crypto.randomUUID(), _revision: 'new', actiu: 'FALS',
  })

  return <section className="admin-carta">
    <div className="admin-heading">
      <h2>{config.nom_ca} · {config.preu} € aprox.{!visible(config) && ' · Oculta'}</h2>
      <button onClick={() => choose('carta', config)}>Configurar la carta</button>
    </div>
    <p>Les altes i les còpies comencen ocultes. Per arxivar un plat, desmarca «Visible a la web». El podràs tornar a activar aquí.</p>
    <button className="secondary" onClick={() => create('categories_carta', { ordre: nextOrder(categories) })}>+ Afegir categoria</button>
    {categories.map(category => {
      const dishes = ordered(data.plats_carta.filter(p => p.categoria === category.id))
      return <section className="admin-section" key={category.id}>
        <div className="admin-heading">
          <h2>{category.nom_ca} ({dishes.length}){!visible(category) ? ' · Oculta' : enabled(category.amagar_titol) ? ' · Títol amagat' : ''}</h2>
          <button className="secondary" onClick={() => choose('categories_carta', category)}>Editar categoria</button>
          <button onClick={() => create('plats_carta', { categoria: category.id, ordre: nextOrder(dishes) })}>+ Afegir plat</button>
        </div>
        <ul className="admin-rows">{dishes.map(dish =>
          <li key={dish.id}>
            <span>{dish.ordre} · {dish.nom_ca}{!visible(dish) && <small> · Arxivat</small>}</span>
            <button className="secondary" onClick={() => create('plats_carta', { ...dish, ordre: nextOrder(dishes) })}>Duplicar</button>
            <button onClick={() => choose('plats_carta', dish)}>Editar</button>
          </li>
        )}</ul>
      </section>
    })}
  </section>
}
