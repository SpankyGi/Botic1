import BookingLink from '../components/BookingLink'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLangRoutes } from '../i18n/LangContext'

export default function Carta({ menu, includeSchema = false }) {
  const { t } = useTranslation()
  const routes = useLangRoutes()
  const [expanded, setExpanded] = useState(null)
  const schema = {
    '@context': 'https://schema.org', '@type': 'Menu', name: menu.title,
    hasMenuSection: menu.sections.map(section => ({
      '@type': 'MenuSection', name: section.title || undefined,
      hasMenuItem: section.items.map(({name, description}) => ({'@type': 'MenuItem', name, description})),
    })),
  }
  return <div className="carta-list">
    {includeSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, '\\u003c')}} />}
    {menu.sections.map((section, index) => {
      const open = !section.title || (expanded?.[section.id] ?? index === 0)
      return <section className="mnu-course" key={section.id}>
        {section.title && <h3><button type="button" className="mnu-course-toggle" aria-expanded={open}
          onClick={() => setExpanded(prev => ({...prev, [section.id]: !open}))}>
          {section.title}<span aria-hidden="true">{open ? '−' : '+'}</span>
        </button></h3>}
        <ul hidden={!open}>
          {section.items.map(dish => <li key={dish.id}>
            <span className="mnu-course-item-mark" aria-hidden="true" />
            <div>{dish.name}<p>{dish.description}</p></div>
          </li>)}
        </ul>
      </section>
    })}
    <BookingLink className="mnu-accordion-return">{t('common.bookTable')} ↗</BookingLink>
  </div>
}
