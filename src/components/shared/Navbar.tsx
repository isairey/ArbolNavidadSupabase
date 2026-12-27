
import { Link, NavLink } from "react-router-dom";
import {
  ArrowRight,
  Gift,
  TreePine,
} from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar" aria-label="Navegación principal">
      <Link to="/" className="navbar__brand">
        <TreePine size={25} strokeWidth={1.8} />
        <span>Mi Árbol de Navidad</span>
      </Link>

      <div className="navbar__links">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `navbar__link ${isActive ? "navbar__link--active" : ""}`
          }
        >
          Inicio
        </NavLink>

        <a href="/#como-funciona" className="navbar__link">
          Cómo funciona
        </a>

        <a href="/#regalos" className="navbar__link">
          Regalos
        </a>
      </div>

      <Link to="/crear" className="navbar__cta">
        <Gift size={17} />
        <span>Crear mi árbol</span>
        <ArrowRight size={16} />
      </Link>
    </nav>
  );
}

export default Navbar;
