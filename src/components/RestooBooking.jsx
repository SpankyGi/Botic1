const BOOKING = {
  ca: ['Trieu el dia, l’hora i el nombre de comensals a Restoo.', 'Continuar la reserva', 'La reserva s’obrirà en una pestanya nova.'],
  es: ['Elija el día, la hora y el número de comensales en Restoo.', 'Continuar con la reserva', 'La reserva se abrirá en una pestaña nueva.'],
  en: ['Choose your date, time and party size on Restoo.', 'Continue booking', 'Restoo will open in a new tab.'],
  fr: ['Choisissez la date, l’heure et le nombre de convives sur Restoo.', 'Continuer la réservation', 'La réservation s’ouvrira dans un nouvel onglet.'],
}

const GIFT_CHECKOUT = {
  ca: ['Regaleu una experiència Bo.TiC.', 'Trieu el vostre xec regal i completeu la compra a la botiga de Bo.TiC a Restoo.', 'Comprar un xec regal', 'La botiga s’obrirà en una pestanya nova.'],
  es: ['Regale una experiencia Bo.TiC.', 'Elija su cheque regalo y complete la compra en la tienda de Bo.TiC en Restoo.', 'Comprar un cheque regalo', 'La tienda se abrirá en una pestaña nueva.'],
  en: ['Give the gift of Bo.TiC.', 'Choose your gift voucher and complete your purchase in the Bo.TiC shop on Restoo.', 'Buy a gift voucher', 'The shop will open in a new tab.'],
  fr: ['Offrez une expérience Bo.TiC.', 'Choisissez votre chèque cadeau et finalisez votre achat dans la boutique Bo.TiC sur Restoo.', 'Acheter un chèque cadeau', 'La boutique s’ouvrira dans un nouvel onglet.'],
}

export default function RestooBooking({ lang, mode = 'booking' }) {
  const isGift = mode === 'gift'
  const [title, description, label, hint] = isGift
    ? GIFT_CHECKOUT[lang] || GIFT_CHECKOUT.ca
    : [null, ...(BOOKING[lang] || BOOKING.ca)]
  const url = `https://bo-tic.myrestoo.net/${lang}/${isGift ? 'tienda' : 'reservar'}`

  return <div className={isGift ? 'restoo-gift-checkout' : 'restoo-booking'} style={{ padding: 'clamp(24px, 5vw, 48px)' }}>
    {title && <h3 style={{ fontSize: 'clamp(24px, 4vw, 36px)', marginBottom: 18 }}>{title}</h3>}
    <p style={{ lineHeight: 1.7, marginBottom: 28 }}>{description}</p>
    <a className="btn-gold" href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
    <p style={{ fontSize: 13, marginTop: 18 }}>{hint}</p>
  </div>
}
