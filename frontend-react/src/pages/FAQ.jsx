import { useState } from 'react';

const groups = [
  {
    id: 'metodos-pago',
    label: 'Métodos de pago',
    icon: '💳',
    questions: [
      ['¿Qué métodos de pago disponibles tienen?', 'Aceptamos varios métodos de pago para tu comodidad. Puedes pagar con tarjetas de crédito y débito (Visa, MasterCard, American Express), pagos a través de plataformas como PayPal y transferencia bancaria. También ofrecemos otros métodos según tu ubicación.'],
      ['¿Puedo pagar con mi tarjeta de crédito/débito?', 'Sí, puedes pagar de manera segura con tu tarjeta de crédito o débito. Aceptamos las principales tarjetas como Visa, MasterCard y American Express. Todas las transacciones están encriptadas para garantizar tu seguridad.'],
      ['¿Puedo usar PayPal para realizar el pago?', 'Sí, PayPal está disponible como método de pago. Si prefieres no usar tarjeta, simplemente selecciona PayPal al momento de pagar y podrás completar la transacción de forma rápida y segura.'],
      ['¿Ofrecen la opción de pago a plazos?', 'Actualmente, no ofrecemos opciones de pago a plazos. Sin embargo, puedes usar plataformas de financiamiento externo como PayPal Credit o servicios de pago diferido si están disponibles.'],
      ['¿Puedo realizar un pago mediante transferencia bancaria?', 'Sí, también aceptamos pagos mediante transferencia bancaria. Durante el proceso de pago, te proporcionaremos los detalles necesarios para realizar la transferencia. Ten en cuenta que los pagos por transferencia pueden tardar entre 1 y 3 días hábiles en procesarse.']
    ]
  },
  {
    id: 'entregas',
    label: 'Entregas',
    icon: '🚚',
    questions: [
      ['¿Tienen entregas a domicilio?', '¡Sí, contamos con servicio de entrega a domicilio! Puedes realizar tu pedido a través de nuestra página web o contactarnos directamente. Asegúrate de proporcionarnos tu dirección completa para que podamos enviarte tus productos lo antes posible. Si tienes alguna duda, no dudes en consultarnos.'],
      ['¿Cuál es el horario de entrega a domicilio?', 'Nuestro horario de entrega es de 8:00 am a 7:00 pm, de lunes a sábado.'],
      ['¿Cuánto tiempo tardará en llegar mi pedido?', 'El pedido puede tardar de 3 a 5 días hábiles.']
    ]
  },
  {
    id: 'seguridad',
    label: 'Seguridad',
    icon: '🛡️',
    questions: [
      ['¿Guardan los datos de mi tarjeta de crédito o débito?', 'No, no almacenamos los datos de tu tarjeta de crédito o débito. Utilizamos plataformas de pago seguras que procesan las transacciones sin que tengamos acceso directo a tu información financiera. Esto garantiza que tus datos estén protegidos y manejados de forma segura.'],
      ['¿Mi información personal está protegida al usar esta página?', 'Sí, tomamos muy en serio la protección de tu información personal. Contamos con políticas de privacidad claras y tecnologías de seguridad para asegurar que tus datos estén protegidos. Nunca compartimos tu información con terceros sin tu consentimiento y cumplimos con las normativas de protección de datos aplicables.']
    ]
  },
  {
    id: 'general',
    label: 'General',
    icon: 'ℹ️',
    questions: [
      ['¿Cuál es el horario de atención?', 'Dulcería García cuenta con un horario de 8:00 am a 9:00 pm.'],
      ['¿Tienen opciones de dulces artesanales o tradicionales?', 'Se cuenta con una amplia variedad de dulces tradicionales.'],
      ['¿Venden dulces al mayoreo?', 'No, actualmente no ofrecemos venta de dulces al mayoreo.']
    ]
  }
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState('metodos-pago');
  const [openQuestion, setOpenQuestion] = useState('');
  const [search, setSearch] = useState('');
  const term = search.trim().toLocaleLowerCase('es');
  const visibleGroups = term
    ? groups.map(group => ({
      ...group,
      questions: group.questions.filter(([question, answer]) =>
        `${question} ${answer}`.toLocaleLowerCase('es').includes(term))
    })).filter(group => group.questions.length > 0)
    : groups.filter(group => group.id === activeCategory);

  return (
    <section className="faq-page">
      <header className="faq-heading"><h1>Preguntas frecuentes</h1></header>
      <div className="faq-content">
        <label className="faq-search">
          <span className="sr-only">Buscar preguntas</span>
          <input type="search" value={search} onChange={event => {
            setSearch(event.target.value);
            setOpenQuestion('');
          }} placeholder="Buscar preguntas o respuestas" />
        </label>
        {!search.trim() && (
          <div className="faq-categories" role="tablist" aria-label="Categorías de preguntas">
            {groups.map(group => (
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === group.id}
                className={activeCategory === group.id ? 'active' : ''}
                onClick={() => {
                  setActiveCategory(group.id);
                  setOpenQuestion('');
                }}
                key={group.id}
              >
                <span aria-hidden="true">{group.icon}</span>
                {group.label}
              </button>
            ))}
          </div>
        )}
        {visibleGroups.length ? visibleGroups.map(group => (
          <section className="faq-group" key={group.id} aria-label={group.label}>
            {search.trim() && <h2>{group.label}</h2>}
            {group.questions.map(([question, answer]) => {
              const key = `${group.id}:${question}`;
              const expanded = openQuestion === key;
              return (
                <article className={`faq-item ${expanded ? 'open' : ''}`} key={key}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenQuestion(expanded ? '' : key)}
                  >
                    {question}<span aria-hidden="true">{expanded ? '−' : '+'}</span>
                  </button>
                  {expanded && <p>{answer}</p>}
                </article>
              );
            })}
          </section>
        )) : <p className="empty-state">No encontramos preguntas que coincidan con la búsqueda.</p>}
      </div>
    </section>
  );
}
