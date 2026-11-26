const values = [
  {
    title: 'Calidad',
    image: 'calidad.png',
    text: 'Nos comprometemos a ofrecer productos y servicios de la más alta calidad, superando las expectativas de nuestros clientes y garantizando su satisfacción.'
  },
  {
    title: 'Responsabilidad',
    image: 'responsabilidad.png',
    text: 'Al actuar con responsabilidad, mejoramos la confianza de nuestros clientes y proveedores, asegurando que cada visita y cada compra sean experiencias positivas y satisfactorias.'
  },
  {
    title: 'Compromiso con el cliente',
    image: 'cooperar.png',
    text: 'Estamos constantemente buscando maneras de mejorar nuestros productos y servicios para ofrecer siempre lo mejor a nuestros clientes, creando relaciones duraderas y continuando endulzando sus momentos más especiales.'
  },
  {
    title: 'Respeto',
    image: 'respeto.png',
    text: 'Fomentar un ambiente de trabajo óptimo, incrementar la satisfacción de nuestro equipo y fortalecer las relaciones con nuestros clientes contribuye a nuestro crecimiento sostenido.'
  }
];

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="hero-badge">Nuestra Historia · +10 años contigo</span>
        <h1>Acerca de <em>Dulcería García</em></h1>
        <p>Una tradición familiar dedicada a endulzar cada celebración con calidez, alegría y sabor auténtico.</p>
      </section>

      <section className="about-story">
        <div className="about-story-copy">
          <div className="about-chips">
            <span>🍭 +10 años de tradición</span>
            <span>🎉 Todo para tus fiestas</span>
            <span>💖 Atención familiar</span>
          </div>
          <p>Somos una dulcería familiar con una tradición que se ha ido construyendo y fortaleciendo a lo largo de más de 10 años. Desde nuestros inicios, hemos estado comprometidos a endulzar los momentos más especiales de nuestros clientes, brindando no solo productos de calidad, sino también una experiencia llena de calidez y atención personalizada, cualidades que solo una familia puede ofrecer.</p>
          <p>En nuestra tienda, encontrarás una amplia variedad de dulces típicos que evocan recuerdos y emociones de nuestra cultura, además de una gran selección de piñatas y accesorios para fiesta. Cada uno de nuestros productos está pensado para hacer de tus celebraciones momentos verdaderamente inolvidables.</p>
          <p>Nos enorgullece ser parte de tus festividades, aportando ese toque de dulzura y alegría que hace la diferencia. Creemos en la importancia de mantener vivas las tradiciones, y por eso nos esforzamos cada día para ofrecerte lo mejor, asegurando que cada visita a nuestra dulcería sea una experiencia llena de satisfacción y felicidad.</p>
        </div>
        <img src="/img/AcercaDe/imagen.png" alt="Dulcería García" />
      </section>

      <section className="about-values">
        <div className="about-values-heading">
          <span className="hero-badge">Lo que nos distingue</span>
          <h2>Nuestros Valores</h2>
          <p>¡Haznos parte de tus momentos y descubre por qué somos tu mejor opción!</p>
        </div>
        <div className="about-values-grid">
          {values.map(value => (
            <article key={value.title}>
              <img src={`/img/AcercaDe/${value.image}`} alt="" />
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
