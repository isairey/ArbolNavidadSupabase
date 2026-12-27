
import { Link } from "react-router-dom";
import {
  TreePine,
  Heart,
  Gift,
  ShieldCheck,
} from "lucide-react";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__container">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__logo">
              <TreePine size={28} strokeWidth={1.7} />
              <span>Mi Árbol de Navidad</span>
            </Link>

            <p>
              Un espacio especial para compartir ilusión,
              buenos deseos y pequeños regalos con las
              personas que más queremos.
            </p>
          </div>

          <div className="site-footer__column">
            <h3>Explorar</h3>

            <Link to="/">Inicio</Link>
            <a href="/#como-funciona">Cómo funciona</a>
            <a href="/#regalos">Regalos</a>
            <Link to="/crear">Crear mi árbol</Link>
          </div>

          <div className="site-footer__column">
            <h3>Tu experiencia</h3>

            <div className="site-footer__feature">
              <Gift size={17} />
              <span>Regalos virtuales y económicos</span>
            </div>

            <div className="site-footer__feature">
              <Heart size={17} />
              <span>Mensajes llenos de cariño</span>
            </div>

            <div className="site-footer__feature">
              <ShieldCheck size={17} />
              <span>Acceso privado para propietarios</span>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>
            © {currentYear} Mi Árbol de Navidad. Todos los
            derechos reservados.
          </p>

          <span className="site-footer__message">
            Hecho con <Heart size={13} fill="currentColor" /> para
            compartir la magia de la Navidad.
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
