
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Gift,
  Heart,
  Sparkles,
  TreePine,
  Users,
  ShieldCheck,
} from "lucide-react";
import heroImage from "../../../assets/hero.png";

function HomePage() {
  return (
    <div className="home-page">
      {/* HERO */}
      <section className="home-hero">
        <div className="home-hero__container">
          <div className="home-hero__content">
            <span className="home-hero__eyebrow">
              <Sparkles size={15} />
              UNA NAVIDAD PARA RECORDAR
            </span>

            <h1>
              La magia de la Navidad
              <span> comienza compartiendo.</span>
            </h1>

            <p className="home-hero__description">
              Crea tu propio árbol navideño, compártelo con
              quienes más quieres y recibe regalos y mensajes
              llenos de cariño desde cualquier lugar.
            </p>

            <div className="home-hero__actions">
              <Link to="/crear" className="home-button home-button--primary">
                Crear mi árbol
                <ArrowRight size={18} />
              </Link>

              <a
                href="#como-funciona"
                className="home-button home-button--secondary"
              >
                Descubrir cómo funciona
              </a>
            </div>

            <div className="home-hero__note">
              <Heart size={16} />
              <span>Comparte ilusión, no necesitas registrarte para regalar.</span>
            </div>
          </div>

          <div className="home-hero__visual">
            <div className="home-hero__image-wrapper">
              <img
                src={heroImage}
                alt="Árbol de Navidad verde decorado con esferas doradas y regalos"
                className="home-hero__image"
              />

              <div className="home-hero__image-caption">
                <Sparkles size={16} />
                <span>Una Navidad llena de momentos especiales</span>
              </div>
            </div>

            <span className="home-hero__decoration home-hero__decoration--one">
              ✦
            </span>
            <span className="home-hero__decoration home-hero__decoration--two">
              ✧
            </span>
          </div>
        </div>
      </section>

      {/* INTRODUCCIÓN */}
      <section className="home-intro">
        <div className="home-intro__container">
          <span className="home-section-label">
            UNA NUEVA FORMA DE COMPARTIR
          </span>

          <h2>
            Esta Navidad, los mejores regalos
            <span> vienen del corazón.</span>
          </h2>

          <p>
            Hay detalles que no tienen precio. Un mensaje,
            una sorpresa o un pequeño regalo pueden convertir
            la Navidad en un recuerdo inolvidable.
          </p>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section
        id="como-funciona"
        className="home-how-it-works"
      >
        <div className="home-section-heading">
          <span className="home-section-label">
            ES MUY SENCILLO
          </span>

          <h2>Comparte la magia en tres pasos</h2>

          <p>
            Tu propio espacio navideño, listo para compartir
            con familiares y amigos.
          </p>
        </div>

        <div className="home-steps">
          <article className="home-step">
            <div className="home-step__icon">
              <TreePine size={29} />
            </div>

            <span className="home-step__number">01</span>

            <h3>Crea tu árbol</h3>

            <p>
              Personaliza tu espacio navideño con tu nombre
              y comparte un enlace único.
            </p>
          </article>

          <article className="home-step">
            <div className="home-step__icon">
              <Users size={29} />
            </div>

            <span className="home-step__number">02</span>

            <h3>Invita a tus personas favoritas</h3>

            <p>
              Envía el enlace a tus familiares, amigos
              y personas especiales.
            </p>
          </article>

          <article className="home-step">
            <div className="home-step__icon">
              <Gift size={29} />
            </div>

            <span className="home-step__number">03</span>

            <h3>Recibe sorpresas</h3>

            <p>
              Recibe regalos virtuales, detalles especiales
              y mensajes llenos de cariño.
            </p>
          </article>
        </div>
      </section>

      {/* REGALOS */}
      <section id="regalos" className="home-gifts">
        <div className="home-gifts__container">
          <div className="home-gifts__content">
            <span className="home-section-label">
              PEQUEÑOS DETALLES, GRANDES EMOCIONES
            </span>

            <h2>
              Cada regalo cuenta
              <span> una historia.</span>
            </h2>

            <p>
              Tus invitados podrán elegir cómo compartir
              sus buenos deseos contigo.
            </p>

            <div className="home-gift-type">
              <div className="home-gift-type__icon">
                <Heart size={23} />
              </div>

              <div>
                <h3>Regalos virtuales</h3>
                <p>
                  Detalles simbólicos acompañados de mensajes
                  especiales, sin costo.
                </p>
              </div>
            </div>

            <div className="home-gift-type">
              <div className="home-gift-type__icon">
                <Gift size={23} />
              </div>

              <div>
                <h3>Regalos económicos</h3>
                <p>
                  Una forma opcional de enviar un pequeño
                  apoyo económico. Esta modalidad estará
                  disponible próximamente.
                </p>
                <span className="home-gift-type__status">
                  Pagos en desarrollo
                </span>
              </div>
            </div>
          </div>

          <div className="home-gifts__illustration">
            <div className="home-gifts__gift-card">
              <span className="home-gifts__gift-symbol">✦</span>
              <Gift size={75} strokeWidth={1.1} />
              <span>Un regalo, un recuerdo.</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACIDAD */}
      <section className="home-privacy">
        <div className="home-privacy__icon">
          <ShieldCheck size={30} />
        </div>

        <div className="home-privacy__content">
          <h2>Tu árbol, tu espacio privado.</h2>
          <p>
            Cada propietario cuenta con un acceso privado
            para administrar su árbol y gestionar los regalos
            que recibe. Tus invitados pueden participar sin
            crear una cuenta.
          </p>
        </div>
      </section>

      {/* LLAMADA A LA ACCIÓN */}
      <section className="home-final-cta">
        <span className="home-section-label">
          LA NAVIDAD SE COMPARTE
        </span>

        <h2>
          Haz que esta Navidad
          <span> sea inolvidable.</span>
        </h2>

        <p>
          Crea tu árbol y comienza a reunir momentos especiales.
        </p>

        <Link to="/crear" className="home-button home-button--light">
          Crear mi árbol
          <ArrowRight size={18} />
        </Link>

        <span className="home-final-cta__decoration">✦</span>
      </section>
    </div>
  );
}

export default HomePage;
