import { Link, NavLink } from "react-router-dom";
import "../css/Navbar.css";

function NavBar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Cine Pulse</Link>
      </div>
      <div className="navbar-links">
        <NavLink to="/" className="nav-link">Home</NavLink>
        <NavLink to="/favorites" className="nav-link">Favorites</NavLink>
        <NavLink to="/watchlist" className="nav-link">Watchlist</NavLink>
        <NavLink to="/anime" className="nav-link">Anime</NavLink>
      </div>
    </nav>
  );
}

export default NavBar;