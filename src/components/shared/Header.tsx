
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  TreePine,
  Gift,
  Sparkles,
} from "lucide-react";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header__container">
        <Link
          to="/"
          className="site-header__brand"
          aria-label="Mi Árbol de Navidad - Inicio"
          onClick={closeMenu}
        >
          <span className="site-header__logo">
            <TreePine size={25} strokeWidth={1.8} />
            <span className="site-header__logo-star">✦</span>
          </span>

          <span className="site-header__brand-text">
            <strong>Mi Árbol</strong>
            <span>de Navidad</span>
          </span>
        </Link>

        <button
          type="button"
          className="site-header__menu-button"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((current) => !current)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav
          id="main-navigation"
          className={`site-header__navigation ${
            menuOpen ? "site-header__navigation--open" : ""
          }`}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `site-header__link ${
                isActive ? "site-header__link--active" : ""
              }`
            }
            onClick={closeMenu}
          >
            Inicio
          </NavLink>

          <a
            href="/#como-funciona"
            className="site-header__link"
            onClick={closeMenu}
          >
            Cómo funciona
          </a>

          <a
            href="/#regalos"
            className="site-header__link"
            onClick={closeMenu}
          >
            Regalos
          </a>

          <Link
            to="/crear"
            className="site-header__cta"
            onClick={closeMenu}
          >
            <Sparkles size={16} />
            <span>Crear mi árbol</span>
            <Gift size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
