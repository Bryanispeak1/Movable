import { Link } from "react-router-dom"
import "../css/Navbar.css"
function NavBar(){
    return <nav className="navbar">
        <div className="navbar-brand">
            <Link to="/">Cine Pulse</Link>
        </div>
        <div className="navbar-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/favorites" className="nav-link">Favorites</Link>
            <Link to="/watchlit">Watchlist</Link>
            <Link to="/Anime">Anime</Link>
        </div>
    </nav>
}

export default NavBar