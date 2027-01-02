import { useTranslation } from 'react-i18next'
import { useLang, useLangRoutes } from '../i18n/LangContext'
import { useMenusData } from '../hooks/useMenusData'
import { useState } from 'react'
import './BookingPrices.css'

const copy = {
  ca: ['Preus per persona', 'Trieu una experiència', 'A la sala', 'A la taula del xef', 'Seleccionar', 'Seleccionat', 'Simulació local · Sense reserva', 'Tornar a reserves'],
  es: ['Precios por persona', 'Elija una experiencia', 'En sala', 'En la mesa del chef', 'Seleccionar', 'Seleccionado', 'Simulación local · Sin reserva', 'Volver a reservas'],
  en: ['Prices per person', 'Choose an experience', 'Dining room', 'Chef’s table', 'Select', 'Selected', 'Local preview · No booking', 'Back to reservations'],
  fr: ['Prix par personne', 'Choisissez une expérience', 'En salle', 'À la table du chef', 'Sélectionner', 'Sélectionné', 'Aperçu local · Sans réservation', 'Retour aux réservations'],
}

export default function BookingPrices({ preview = false }) {
  const lang = useLang()
  const { t } = useTranslation()
  const routes = useLangRoutes()
  const [unit, title, room, table, select, selected, demo, back] = copy[lang]
  const [choice, setChoice] = useState('')
  const prices = new Map(useMenusData().map(m => [m.id, m]))
  const chef = prices.get('chef')
  const menus = [
    prices.get('degustacio'),
    { ...chef, id: 'chef-room', zone: room },
    { ...chef, id: 'chef-table', zone: table },
    prices.get('carta'),
    prices.get('esencia'),
  ].filter(m => m?.price)
  if (!menus.length) return null
  return <section id="preus" className={'booking-prices' + (preview ? ' price-demo' : '')} aria-label={unit}>
    {preview && <><div className="demo-banner">{demo}</div><h1>{title}</h1></>}
    <header><h2>{unit}</h2><p>{t('menus.info01')}</p></header>
    <div className="bp-grid">
      {menus.map(({id, title, price, note, zone}) => {
        return <article key={id}>
          <h3>{title}{zone && <small>{zone}</small>}</h3>
          <strong>{price}{id === 'carta' && <small> {t('menus.approx')}</small>}</strong>
          {id === 'carta' && note && <p>{note}</p>}
          {id === 'esencia' && <p>{t('menus.esenciaNote')}</p>}
          {preview && <button type="button" aria-pressed={choice === id} onClick={() => setChoice(id)}>{choice === id ? '✓ ' + selected : select}</button>}
        </article>
      })}
    </div>
    {preview && <a href={routes.reserves}>← {back}</a>}
  </section>
}
