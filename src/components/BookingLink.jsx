import { useLang, useLangRoutes } from '../i18n/LangContext'
import { useLocation } from 'react-router-dom'

const notices = {
  ca: ['Més de 6 persones?', 'Reserva només per correu', 'S’obre en una pestanya nova'],
  es: ['¿Más de 6 personas?', 'Reserva solo por correo', 'Se abre en otra pestaña'],
  en: ['More than 6 guests?', 'Book by email only', 'Opens in a new tab'],
  fr: ['Plus de 6 personnes ?', 'Réservation par e-mail uniquement', 'Ouverture dans un nouvel onglet'],
}

export function GroupNotice({ compact = false, tabIndex }) {
  const [group, action] = notices[useLang()]
  return <a className={'group-mail' + (compact ? ' group-mail--compact' : '')}
    href="mailto:restaurant@bo-tic.com" tabIndex={tabIndex} title="restaurant@bo-tic.com">
    <strong>{group}</strong>{' '}<span>{action}</span>
    {!compact && <span className="group-address">restaurant@bo-tic.com</span>}
  </a>
}

export function PriceLink() {
  const { reserves } = useLangRoutes()
  const lang = useLang()
  return <a className="booking-price-link" href={reserves + '#preus'}>
    {{ca:'Preus', es:'Precios', en:'Prices', fr:'Tarifs'}[lang]}
  </a>
}

export default function BookingLink({ children, ...props }) {
  const lang = useLang()
  const { reserves } = useLangRoutes()
  const { search } = useLocation()
  const showPreview = import.meta.env.DEV && new URLSearchParams(search).get('prova') === 'experiencies'
  const href = showPreview ? reserves + '?prova=experiencies' : `https://bo-tic.myrestoo.net/${lang}/reservar`
  return <a {...props} href={href}
    target="_blank" rel="noopener">
    {children}<span className="sr-only"> ({notices[lang][2]})</span>
  </a>
}
